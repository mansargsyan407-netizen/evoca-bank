import { useState, useEffect, useRef, useCallback } from "react";
import {
  MessageCircle, X, Send, ArrowLeft, User as UserIcon,
  Mic, MicOff, Square, Play, Pause,
  Phone, PhoneOff, Video, VideoOff, Trash2, MapPin,
} from "lucide-react";
import {
  collection, doc, onSnapshot, addDoc, deleteDoc, setDoc, updateDoc,
  runTransaction, serverTimestamp, orderBy, query, where,
} from "firebase/firestore";
import AgoraRTC from "agora-rtc-sdk-ng";
import { useAuth } from "./AuthContext";
import { db } from "./firebase";

/* ---------- Կարգավորումներ ---------- */
const ADMIN_EMAILS = ["mansargsyan407@gmail.com"];
const AGORA_APP_ID = "68fb5f54cfa7407aabe0763c705aa345";
const TOKEN_URL = "https://token-server-livid.vercel.app/api/token";
const MAX_RECORD_MS = 20000;
const RING_TIMEOUT_MS = 30000;
const ENDED = ["ended", "declined", "missed"];
const LIVE_MS = 15 * 60 * 1000; // ապրող տեղադրության տևողությունը՝ 15 րոպե
const LIVE_THROTTLE_MS = 8000; // թարմացման նվազագույն ընդմիջում
const TARGET_ACCURACY_M = 25; // ≤25 մ՝ ուղարկվում է անմիջապես
const GOOD_ACCURACY_M = 100; // ≤100 մ՝ համարվում է ճշգրիտ, ավելին՝ հարցնում ենք user-ին
const LIVE_MAX_ACC_M = 150; // ապրող ռեժիմը չի սկսվում ավելի վատ ճշգրտությամբ

const blobToBase64 = (blob) =>
  new Promise((res, rej) => {
    const r = new FileReader();
    r.onloadend = () => res(r.result);
    r.onerror = rej;
    r.readAsDataURL(blob);
  });

const pickMime = () => {
  if (typeof MediaRecorder === "undefined") return "";
  return ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"]
    .find((t) => MediaRecorder.isTypeSupported?.(t)) || "";
};

const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

const bubble = (mine) =>
  mine
    ? "bg-[#e05a4e] text-white rounded-br-sm"
    : "bg-white text-[#0d3a5c] border border-gray-200 rounded-bl-sm";

/* ---------- Voice bubble ---------- */
function VoiceBubble({ dataUrl, mine }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  return (
    <div className={`flex items-center gap-2 rounded-2xl px-3 py-2 ${bubble(mine)}`}>
      <button
        type="button"
        onClick={() => (playing ? audioRef.current?.pause() : audioRef.current?.play())}
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${mine ? "bg-white/20" : "bg-gray-100"}`}
      >
        {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
      </button>
      <audio
        ref={audioRef}
        src={dataUrl}
        className="hidden"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
      />
      <span className="text-xs font-bold">Ձայնային հաղորդագրություն</span>
    </div>
  );
}

/* ---------- Location bubble ---------- */
function LocationBubble({ lat, lng, mine, live, ended, liveUntil, accuracy }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!live || ended) return;
    const t = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(t);
  }, [live, ended]);

  const active = !!live && !ended && (liveUntil || 0) > now;
  const embed = `https://maps.google.com/maps?q=${lat},${lng}&z=18&output=embed`;
  const link = `https://www.google.com/maps?q=${lat},${lng}`;

  return (
    <div className={`w-56 max-w-[75%] overflow-hidden rounded-2xl ${bubble(mine)}`}>
      {live && (
        <div className="flex items-center gap-1.5 px-3 pt-2 text-[11px] font-bold">
          {active ? (
            <>
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              Ապրող տեղադրություն
            </>
          ) : (
            "Ապրող տեղադրությունն ավարտվել է"
          )}
        </div>
      )}
      <iframe
        title="Location"
        src={embed}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="mt-1 h-32 w-full border-0"
      />
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-1 px-3 py-2 text-xs font-bold underline"
      >
        <MapPin className="h-3.5 w-3.5" /> Բացել Google Maps-ում
      </a>
      {typeof accuracy === "number" && (
        <div className={`px-3 pb-2 text-[10px] font-semibold ${accuracy > 100 ? "text-amber-500" : "opacity-80"}`}>
          {accuracy > 100
            ? `Մոտավոր տեղադրություն (±${accuracy} մ). սարքը GPS չունի կամ ազդանշանը թույլ է`
            : `Ճշգրտություն՝ ±${accuracy} մ`}
        </div>
      )}
    </div>
  );
}

/* ---------- Widget ---------- */
export default function ChatWidget() {
  const { user, login } = useAuth();
  const isAdmin = !!user && ADMIN_EMAILS.includes(user.email);

  const [open, setOpen] = useState(false);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [locConfirm, setLocConfirm] = useState(false);
  const [locating, setLocating] = useState(false);
  const [liveActive, setLiveActive] = useState(false);
  const [pendingLoc, setPendingLoc] = useState(null);

  const [incoming, setIncoming] = useState(null);
  const [activeCall, setActiveCall] = useState(null);
  const [callError, setCallError] = useState(null);
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const [seconds, setSeconds] = useState(0);

  const bottomRef = useRef(null);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const recTimeoutRef = useRef(null);

  const watchIdRef = useRef(null);
  const liveRef = useRef(null);
  const liveTimerRef = useRef(null);
  const lastSentRef = useRef(0);

  const clientRef = useRef(null);
  const tracksRef = useRef([]);
  const callIdRef = useRef(null);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const localVideoTrackRef = useRef(null);
  const remoteVideoTrackRef = useRef(null);

  // Callback ref-եր՝ video track-ը նվագարկվում է հենց container-ը DOM-ում հայտնվի
  const attachLocalVideo = useCallback((el) => {
    localVideoRef.current = el;
    if (el) localVideoTrackRef.current?.play(el);
  }, []);
  const attachRemoteVideo = useCallback((el) => {
    remoteVideoRef.current = el;
    if (el) remoteVideoTrackRef.current?.play(el);
  }, []);

  const convId = isAdmin ? selectedUser?.email : user?.email;

  const onSnapError = (label) => (err) => {
    console.error(`[firestore:${label}]`, err);
    setCallError(`Սխալ (${label}): ${err.code || err.message}`);
  };

  /* Օգտատիրոջ ավտոմատ գրանցում Firestore-ում մուտք գործելիս */
  useEffect(() => {
    if (!user || isAdmin) return;
    const registerUser = async () => {
      try {
        await setDoc(
          doc(db, "users", user.email),
          {
            email: user.email,
            name: user.displayName || user.email.split("@")[0],
            picture: user.photoURL || "",
          },
          { merge: true }
        );
      } catch (err) {
        console.error("Error registering user:", err);
      }
    };
    registerUser();
  }, [user, isAdmin]);

  /* Admin՝ user-ների ցուցակ */
  useEffect(() => {
    if (!open || !isAdmin) return;
    return onSnapshot(
      collection(db, "users"),
      (snap) => {
        // Նույն email-ով մի քանի փաստաթուղթ → մեկ user (պահում ենք ամենաթարմը)
        const byEmail = new Map();
        snap.docs.forEach((d) => {
          const u = d.data();
          if (!u.email || ADMIN_EMAILS.includes(u.email)) return;
          const key = u.email.trim().toLowerCase();
          const prev = byEmail.get(key);
          if (!prev) { byEmail.set(key, u); return; }
          const newer = (u.lastMessageAt?.seconds || 0) > (prev.lastMessageAt?.seconds || 0);
          const base = newer ? u : prev;
          const other = newer ? prev : u;
          byEmail.set(key, {
            ...base,
            name: base.name || other.name,
            picture: base.picture || other.picture || "",
          });
        });
        const list = Array.from(byEmail.values());
        list.sort((a, b) => (b.lastMessageAt?.seconds || 0) - (a.lastMessageAt?.seconds || 0));
        setUsers(list);
      },
      onSnapError("users")
    );
  }, [open, isAdmin]);

  /* Հաղորդագրություններ */
  useEffect(() => {
    if (!open || !convId) { setMessages([]); return; }
    const q = query(collection(db, "conversations", convId, "messages"), orderBy("createdAt", "asc"));
    return onSnapshot(
      q,
      (snap) => setMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      onSnapError("messages")
    );
  }, [open, convId]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const send = async (payload, preview) => {
    const ref = await addDoc(collection(db, "conversations", convId, "messages"), {
      ...payload,
      sender: isAdmin ? "admin" : "user",
      createdAt: serverTimestamp(),
    });
    await setDoc(
      doc(db, "users", convId),
      {
        email: convId,
        name: isAdmin ? (selectedUser?.name || convId) : (user?.displayName || convId.split("@")[0]),
        picture: isAdmin ? (selectedUser?.picture || "") : (user?.photoURL || ""),
        lastMessageAt: serverTimestamp(),
        lastMessageText: preview,
      },
      { merge: true }
    );
    return ref;
  };

  const sendText = async (e) => {
    e.preventDefault();
    const t = text.trim();
    if (!t || !convId) return;
    setText("");
    await send({ type: "text", text: t }, t).catch(onSnapError("send"));
  };

  const deleteMessage = async (m) => {
    try {
      await deleteDoc(doc(db, "conversations", convId, "messages", m.id));
    } catch (err) {
      onSnapError("delete")(err);
    }
  };

  /* ---------- Ձայնային հաղորդագրություն ---------- */
  const startRecording = async () => {
    if (!convId) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = pickMime();
      const rec = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      recorderRef.current = rec;
      chunksRef.current = [];
      rec.ondataavailable = (e) => e.data.size > 0 && chunksRef.current.push(e.data);
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        clearTimeout(recTimeoutRef.current);
        setIsRecording(false);
        setUploading(true);
        try {
          const blob = new Blob(chunksRef.current, { type: rec.mimeType || mimeType || "audio/webm" });
          const dataUrl = await blobToBase64(blob);
          await send({ type: "voice", audioData: dataUrl }, "🎤 Ձայնային հաղորդագրություն");
        } catch (err) {
          console.error("Voice save failed:", err);
          setCallError("Չհաջողվեց ուղարկել ձայնային հաղորդագրությունը։");
        } finally {
          setUploading(false);
        }
      };
      rec.start();
      setIsRecording(true);
      recTimeoutRef.current = setTimeout(() => rec.state === "recording" && rec.stop(), MAX_RECORD_MS);
    } catch (err) {
      console.error(err);
      setCallError("Խոսափողի մուտքը արգելված է կամ անհասանելի է։");
    }
  };
  const stopRecording = () => recorderRef.current?.state === "recording" && recorderRef.current.stop();

  /* ---------- Տեղադրություն ---------- */
  const geoError = (err) => {
    setLocating(false);
    if (err.code === 1) setCallError("Տեղադրության թույլտվությունը մերժված է։ Թույլատրեք այն browser-ի կարգավորումներից։");
    else if (err.code === 3) setCallError("Տեղադրությունը որոշելու ժամանակը սպառվեց։ Փորձեք նորից։");
    else setCallError("Չհաջողվեց որոշել տեղադրությունը։");
  };

  /* Տեղադրության հաղորդագրության ուղարկում */
  const postLocation = async (c) => {
    setPendingLoc(null);
    setLocating(true);
    try {
      await send(
        { type: "location", lat: c.latitude, lng: c.longitude, accuracy: Math.round(c.accuracy) },
        "📍 Տեղադրություն"
      );
    } catch (err) {
      onSnapError("location")(err);
    } finally {
      setLocating(false);
    }
  };

  /* Մեկանգամյա տեղադրություն */
  const sendLocation = () => {
    setLocConfirm(false);
    if (!convId) return;
    if (!navigator.geolocation) {
      setCallError("Ձեր browser-ը չի աջակցում տեղադրության որոշմանը։");
      return;
    }
    setLocating(true);

    // Սպասում ենք ամենաճշգրիտ GPS ազդանշանին (մինչև ~12 վրկ կամ ≤25 մ ճշգրտություն)
    let best = null;
    let done = false;
    let watchId = null;
    let timer = null;

    const finish = async () => {
      if (done) return;
      done = true;
      navigator.geolocation.clearWatch(watchId);
      clearTimeout(timer);
      if (!best) {
        setLocating(false);
        setCallError("Չհաջողվեց որոշել տեղադրությունը։");
        return;
      }
      if (best.accuracy <= GOOD_ACCURACY_M) {
        postLocation(best);
      } else {
        // Ճշգրտությունը ցածր է. չենք ուղարկում «պատահական» կետ առանց հարցնելու
        setLocating(false);
        setPendingLoc(best);
      }
    };

    watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        if (!best || accuracy < best.accuracy) best = { latitude, longitude, accuracy };
        if (accuracy <= TARGET_ACCURACY_M) finish();
      },
      (err) => {
        if (done) return;
        if (best) return finish();
        done = true;
        navigator.geolocation.clearWatch(watchId);
        clearTimeout(timer);
        geoError(err);
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
    );
    timer = setTimeout(finish, 18000);
  };

  /* Ապրող տեղադրության կանգնեցում (օգտագործում է միայն ref-եր) */
  const stopLive = useCallback(() => {
    if (watchIdRef.current != null) {
      navigator.geolocation?.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    clearTimeout(liveTimerRef.current);
    liveTimerRef.current = null;
    const cur = liveRef.current;
    liveRef.current = null;
    if (cur?.ref) updateDoc(cur.ref, { ended: true }).catch(() => {});
    setLiveActive(false);
    setLocating(false);
  }, []);

  /* Ապրող տեղադրության սկիզբ (15 րոպե) */
  const startLive = () => {
    setLocConfirm(false);
    if (!convId || liveRef.current || watchIdRef.current != null) return;
    if (!navigator.geolocation) {
      setCallError("Ձեր browser-ը չի աջակցում տեղադրության որոշմանը։");
      return;
    }
    setLocating(true);
    let creating = false;

    watchIdRef.current = navigator.geolocation.watchPosition(
      async (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        const data = { lat: latitude, lng: longitude, accuracy: Math.round(accuracy) };
        // Վատ ճշգրտությամբ դիրքերը չեն ուղարկվում
        if (!liveRef.current && accuracy > LIVE_MAX_ACC_M) return;
        if (liveRef.current && accuracy > 300) return;
        try {
          if (!liveRef.current) {
            if (creating) return;
            creating = true;
            const until = Date.now() + LIVE_MS;
            const ref = await send(
              { type: "location", ...data, live: true, ended: false, liveUntil: until },
              "📍 Ապրող տեղադրություն"
            );
            liveRef.current = { ref, until };
            lastSentRef.current = Date.now();
            setLiveActive(true);
            setLocating(false);
            clearTimeout(liveTimerRef.current);
            liveTimerRef.current = setTimeout(stopLive, LIVE_MS);
            return;
          }
          if (Date.now() - lastSentRef.current < LIVE_THROTTLE_MS) return;
          lastSentRef.current = Date.now();
          await updateDoc(liveRef.current.ref, { ...data, updatedAt: serverTimestamp() });
        } catch (err) {
          onSnapError("location")(err);
          stopLive();
        }
      },
      (err) => {
        geoError(err);
        stopLive();
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
    );

    // Եթե 25 վրկ-ում ճշգրիտ դիրք չստացվեց՝ չենք սկսում
    liveTimerRef.current = setTimeout(() => {
      if (!liveRef.current) {
        setCallError("Չհաջողվեց ստանալ ճշգրիտ տեղադրություն։ Փորձեք հեռախոսից՝ GPS-ը միացված, բացօթյա։");
        stopLive();
      }
    }, 25000);
  };

  /* ---------- Agora ---------- */
  const leaveChannel = async () => {
    try {
      tracksRef.current.forEach((t) => { t.stop(); t.close(); });
    } catch (e) {
      console.error("Error stopping tracks:", e);
    }
    tracksRef.current = [];
    localVideoTrackRef.current = null;
    remoteVideoTrackRef.current = null;
    const c = clientRef.current;
    clientRef.current = null;
    if (c) await c.leave().catch(() => {});
    setMuted(false);
    setCameraOff(false);
  };

  const cleanupCall = async () => {
    callIdRef.current = null;
    await leaveChannel();
    setActiveCall(null);
    setSeconds(0);
  };

  const hangUp = async () => {
    const id = callIdRef.current;
    if (id) await updateDoc(doc(db, "calls", id), { status: "ended" }).catch(() => {});
    await cleanupCall();
  };

  const failCall = async (err) => {
    console.error("[call] failed:", err);
    const msg = `${err?.code || ""} ${err?.message || err?.name || ""}`;
    if (err?.code === "permission-denied") {
      setCallError("Firebase-ը մերժեց զանգի հասանելիությունը։ Ստուգեք Firestore Rules-ը։");
    } else if (/token request failed|Failed to fetch/i.test(msg)) {
      setCallError("Token server-ը չի պատասխանում։ Ստուգեք TOKEN_URL-ը։");
    } else if (/dynamic use static key|CAN_NOT_GET_GATEWAY_SERVER|invalid vendor key|invalid token|invalid app/i.test(msg)) {
      setCallError("Agora token-ը սխալ է։ Ստուգեք, որ App ID-ն և certificate-ը նույն project-ինն են։");
    } else {
      setCallError("Չհաջողվեց միանալ զանգին։ Փորձեք նորից։");
    }
    await hangUp();
  };

  const joinChannel = async (channel, type) => {
    AgoraRTC.onAutoplayFailed = () => setCallError("Սեղմեք էկրանի վրա՝ ձայնը միացնելու համար։");

    const client = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" });
    clientRef.current = client;

    client.on("user-published", async (ru, media) => {
      try {
        await client.subscribe(ru, media);
        if (media === "video") {
          remoteVideoTrackRef.current = ru.videoTrack;
          if (remoteVideoRef.current) ru.videoTrack.play(remoteVideoRef.current);
        }
        if (media === "audio") ru.audioTrack.play();
      } catch (e) {
        console.error("subscribe failed", e);
      }
    });
    client.on("user-unpublished", (ru, media) => {
      if (media === "video") remoteVideoTrackRef.current = null;
    });
    client.on("user-left", () => hangUp());

    const tracks = [];
    tracksRef.current = tracks;
    const missing = [];

    try {
      tracks.push(await AgoraRTC.createMicrophoneAudioTrack());
    } catch (e) {
      console.warn("Microphone unavailable:", e);
      missing.push("խոսափողը");
    }

    if (type === "video") {
      try {
        const cam = await AgoraRTC.createCameraVideoTrack();
        tracks.push(cam);
        localVideoTrackRef.current = cam;
        if (localVideoRef.current) cam.play(localVideoRef.current);
      } catch (e) {
        console.warn("Camera unavailable:", e);
        missing.push("տեսախցիկը");
      }
    }

    const tokenRes = await fetch(`${TOKEN_URL}?channel=${encodeURIComponent(channel)}`);
    if (!tokenRes.ok) throw new Error("token request failed");
    const { token } = await tokenRes.json();
    if (!token) throw new Error("token request failed");
    await client.join(AGORA_APP_ID, channel, token, null);

    if (tracks.length > 0) await client.publish(tracks);

    if (missing.length > 0) {
      setCallError(
        `Ձեր ${missing.join(" և ")} հասանելի չէ (գուցե զբաղված է այլ browser-ով), զանգը շարունակվում է առանց դրա։`
      );
    }
  };

  /* Մուտքային զանգեր */
  useEffect(() => {
    if (!user) return;
    const base = [collection(db, "calls"), where("status", "==", "ringing")];
    const q = isAdmin
      ? query(...base, where("initiator", "==", "user"))
      : query(...base, where("customerId", "==", user.email), where("initiator", "==", "admin"));
    return onSnapshot(
      q,
      (snap) => {
        const fresh = snap.docs.filter((d) => {
          const t = d.data().createdAt?.toMillis?.();
          return !t || Date.now() - t < RING_TIMEOUT_MS + 5000;
        });
        setIncoming(fresh[0] ? { id: fresh[0].id, ...fresh[0].data() } : null);
      },
      onSnapError("calls")
    );
  }, [user, isAdmin]);

  useEffect(() => {
    if (!incoming) return;
    const t = setTimeout(() => setIncoming(null), RING_TIMEOUT_MS);
    return () => clearTimeout(t);
  }, [incoming?.id]);

  useEffect(() => {
    if (!activeCall?.id) return;
    return onSnapshot(doc(db, "calls", activeCall.id), (snap) => {
      const d = snap.data();
      if (!d || ENDED.includes(d.status)) {
        if (d?.status === "declined") setCallError("Զանգը մերժվեց։");
        if (d?.status === "missed") setCallError("Զանգին չպատասխանեցին։");
        cleanupCall();
      } else if (d.status === "active") {
        setActiveCall((p) => (p && p.status !== "active" ? { ...p, status: "active" } : p));
      }
    });
  }, [activeCall?.id]);

  useEffect(() => {
    if (activeCall?.status !== "ringing" || !activeCall.isCaller) return;
    const t = setTimeout(
      () => updateDoc(doc(db, "calls", activeCall.id), { status: "missed" }).catch(() => {}),
      RING_TIMEOUT_MS
    );
    return () => clearTimeout(t);
  }, [activeCall?.status, activeCall?.id, activeCall?.isCaller]);

  useEffect(() => {
    if (activeCall?.status !== "active") return;
    setSeconds(0);
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [activeCall?.status]);

  useEffect(() => {
    const onLeave = () => {
      const id = callIdRef.current;
      if (id) updateDoc(doc(db, "calls", id), { status: "ended" }).catch(() => {});
      stopLive();
    };
    window.addEventListener("pagehide", onLeave);
    return () => window.removeEventListener("pagehide", onLeave);
  }, [stopLive]);

  useEffect(() => () => { leaveChannel(); stopLive(); }, []);

  const startCall = async (type) => {
    if (!convId || activeCall) return;
    setCallError(null);
    let callRef = null;
    try {
      callRef = await addDoc(collection(db, "calls"), {
        customerId: convId,
        initiator: isAdmin ? "admin" : "user",
        type,
        status: "ringing",
        createdAt: serverTimestamp(),
      });
      callIdRef.current = callRef.id;
      setActiveCall({ id: callRef.id, type, status: "ringing", isCaller: true });
      await joinChannel(callRef.id, type);
    } catch (err) {
      if (callRef) await updateDoc(doc(db, "calls", callRef.id), { status: "ended" }).catch(() => {});
      await failCall(err);
    }
  };

  const acceptCall = async () => {
    const call = incoming;
    if (!call) return;
    setCallError(null);
    try {
      await runTransaction(db, async (tx) => {
        const callRef = doc(db, "calls", call.id);
        const s = await tx.get(callRef);
        if (s.data()?.status !== "ringing") throw new Error("taken");
        tx.update(callRef, { status: "active" });
      });
    } catch (err) {
      setIncoming(null);
      return setCallError("Այս զանգն արդեն ընդունվել է կամ ավարտվել է։");
    }
    try {
      callIdRef.current = call.id;
      setActiveCall({ id: call.id, type: call.type, status: "active", isCaller: false });
      setIncoming(null);
      if (isAdmin) {
        setSelectedUser(users.find((u) => u.email === call.customerId) || { email: call.customerId, name: call.customerId });
        setOpen(true);
      }
      await joinChannel(call.id, call.type);
    } catch (err) {
      await failCall(err);
    }
  };

  const declineCall = async () => {
    if (!incoming) return;
    await updateDoc(doc(db, "calls", incoming.id), { status: "declined" }).catch(() => {});
    setIncoming(null);
  };

  const toggleMute = () => {
    const t = tracksRef.current.find((x) => x.trackMediaType === "audio");
    if (t) { t.setEnabled(muted); setMuted(!muted); }
  };
  const toggleCamera = () => {
    const t = tracksRef.current.find((x) => x.trackMediaType === "video");
    if (t) { t.setEnabled(cameraOff); setCameraOff(!cameraOff); }
  };

  const iconBtn = "flex h-8 w-8 items-center justify-center rounded-full bg-white/10 hover:bg-white/20";
  const ctrlBtn = "flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25";

  return (
    <>
      {/* Location confirm */}
      {locConfirm && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-xs rounded-2xl bg-white p-5 text-center shadow-2xl">
            <MapPin className="mx-auto mb-2 h-10 w-10 text-[#e05a4e]" />
            <h3 className="text-sm font-black text-[#0d3a5c]">Կիսվե՞լ տեղադրությամբ</h3>
            <p className="mt-1 text-xs text-gray-500">
              Ձեր գտնվելու վայրը կուղարկվի այս զրույցում և կերևա Google Maps-ով։
              Browser-ը նույնպես կհարցնի թույլտվություն։
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <button
                onClick={sendLocation}
                className="rounded-full bg-[#e05a4e] py-2 text-xs font-black text-white hover:bg-[#c94a3f]"
              >
                Ուղարկել հիմա (մեկ անգամ)
              </button>
              <button
                onClick={startLive}
                className="rounded-full bg-[#0d3a5c] py-2 text-xs font-black text-white hover:bg-[#0a2e49]"
              >
                Կիսվել ապրող՝ 15 րոպե
              </button>
              <button
                onClick={() => setLocConfirm(false)}
                className="rounded-full bg-gray-100 py-2 text-xs font-black text-gray-600 hover:bg-gray-200"
              >
                Չեղարկել
              </button>
            </div>
            <p className="mt-3 text-[10px] text-gray-400">
              Ապրող տեղադրությունը կարող եք կանգնեցնել ցանկացած պահի։
            </p>
          </div>
        </div>
      )}

      {/* Low accuracy warning */}
      {pendingLoc && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-xs rounded-2xl bg-white p-5 text-center shadow-2xl">
            <MapPin className="mx-auto mb-2 h-10 w-10 text-amber-500" />
            <h3 className="text-sm font-black text-[#0d3a5c]">Տեղադրությունը ճշգրիտ չէ</h3>
            <p className="mt-1 text-xs text-gray-500">
              Սարքը որոշել է ձեր դիրքը միայն մոտավորապես՝ ±{Math.round(pendingLoc.accuracy)} մ ճշգրտությամբ։
              Քարտեզի կետը կարող է տարբերվել իրական վայրից։
              Ճշգրիտ արդյունքի համար փորձեք հեռախոսից՝ GPS-ը միացված, բացօթյա կամ պատուհանի մոտ։
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <button
                onClick={() => { setPendingLoc(null); sendLocation(); }}
                className="rounded-full bg-[#e05a4e] py-2 text-xs font-black text-white hover:bg-[#c94a3f]"
              >
                Փորձել նորից
              </button>
              <button
                onClick={() => postLocation(pendingLoc)}
                className="rounded-full bg-gray-100 py-2 text-xs font-black text-gray-600 hover:bg-gray-200"
              >
                Ուղարկել միևնույնն է
              </button>
              <button
                onClick={() => setPendingLoc(null)}
                className="rounded-full bg-gray-100 py-2 text-xs font-black text-gray-600 hover:bg-gray-200"
              >
                Չեղարկել
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Error toast */}
      {callError && (
        <div role="alert" className="fixed bottom-28 right-6 z-[80] w-72 rounded-2xl border border-red-200 bg-red-50 p-3 shadow-xl">
          <p className="break-words text-xs font-semibold text-red-700">{callError}</p>
          <button onClick={() => setCallError(null)} className="mt-2 text-[11px] font-semibold text-red-500 underline">
            Փակել
          </button>
        </div>
      )}

      {/* Incoming call */}
      {incoming && !activeCall && (
        <div className="fixed bottom-28 right-6 z-[60] w-72 rounded-2xl border border-gray-200 bg-white p-4 shadow-2xl">
          <p className="text-xs font-bold uppercase text-gray-400">
            {incoming.type === "video" ? "Մուտքային տեսազանգ" : "Մուտքային զանգ"}
          </p>
          <p className="mt-1 text-sm font-black text-[#0d3a5c]">
            {isAdmin
              ? users.find((u) => u.email === incoming.customerId)?.name || incoming.customerId
              : "Team աջակցություն"}
          </p>
          <div className="mt-3 flex gap-2">
            <button onClick={acceptCall} className="flex flex-1 items-center justify-center gap-1 rounded-full bg-emerald-500 py-2 text-xs font-black text-white hover:bg-emerald-600">
              <Phone className="h-4 w-4" /> Ընդունել
            </button>
            <button onClick={declineCall} className="flex flex-1 items-center justify-center gap-1 rounded-full bg-red-500 py-2 text-xs font-black text-white hover:bg-red-600">
              <PhoneOff className="h-4 w-4" /> Մերժել
            </button>
          </div>
        </div>
      )}

      {/* Active call overlay */}
      {activeCall && (
        <div className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-black/85">
          <p className="mb-3 text-sm font-bold text-white/80">
            {activeCall.status === "ringing" ? "Զանգում է..." : fmt(seconds)}
          </p>

          {activeCall.type === "video" ? (
            <div className="relative h-[70vh] w-[92vw] max-w-3xl overflow-hidden rounded-2xl bg-slate-900">
              <div ref={attachRemoteVideo} className="h-full w-full" />
              <div
                ref={attachLocalVideo}
                className="absolute bottom-4 right-4 h-32 w-24 overflow-hidden rounded-xl border-2 border-white/30 bg-slate-800 sm:h-40 sm:w-32"
              />
            </div>
          ) : (
            <div className="flex h-32 w-32 items-center justify-center rounded-full bg-white/10">
              <Phone className="h-12 w-12 text-white" />
            </div>
          )}

          <div className="mt-6 flex items-center gap-4">
            <button onClick={toggleMute} className={ctrlBtn} aria-label="Mute">
              {muted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </button>
            {activeCall.type === "video" && (
              <button onClick={toggleCamera} className={ctrlBtn} aria-label="Camera">
                {cameraOff ? <VideoOff className="h-5 w-5" /> : <Video className="h-5 w-5" />}
              </button>
            )}
            <button onClick={hangUp} className="flex h-14 w-14 items-center justify-center rounded-full bg-red-500 text-white hover:bg-red-600" aria-label="Ավարտել">
              <PhoneOff className="h-6 w-6" />
            </button>
          </div>
        </div>
      )}

      {/* Floating icon */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#e05a4e] text-white shadow-2xl hover:bg-[#c94a3f] active:scale-90 transition-all"
        aria-label="Chat"
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>

      {open && (
        <div className={`fixed bottom-24 right-6 z-50 flex h-[500px] w-[92vw] overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl ${isAdmin ? "max-w-[640px]" : "max-w-[380px]"}`}>
          {!user ? (
            <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
              <MessageCircle className="mb-3 h-12 w-12 text-[#e05a4e]" />
              <h3 className="text-base font-black text-[#0d3a5c]">Առցանց աջակցություն</h3>
              <p className="mt-1 text-xs text-gray-500">
                Զրույցը սկսելու և զանգեր կատարելու համար խնդրում ենք մուտք գործել ձեր հաշիվ։
              </p>
              <button
                onClick={login}
                className="mt-4 rounded-full bg-[#e05a4e] px-6 py-2.5 text-xs font-black text-white shadow-md hover:bg-[#c94a3f]"
              >
                Մուտք գործել Google-ով
              </button>
            </div>
          ) : (
            <>
              {isAdmin && (
                <div className={`w-full flex-col border-r border-gray-100 sm:flex sm:w-56 ${selectedUser ? "hidden" : "flex"}`}>
                  <div className="border-b border-gray-100 bg-[#0d3a5c] px-4 py-3 text-sm font-black text-white">
                    Օգտատերեր ({users.length})
                  </div>
                  <div className="flex-1 overflow-y-auto">
                    {users.length === 0 && <p className="p-4 text-xs text-gray-400">Դեռ գրանցված user չկա</p>}
                    {users.map((u) => (
                      <button
                        key={u.email}
                        onClick={() => setSelectedUser(u)}
                        className={`flex w-full items-center gap-2 border-b border-gray-50 px-3 py-3 text-left hover:bg-gray-50 ${selectedUser?.email === u.email ? "bg-gray-100" : ""}`}
                      >
                        {u.picture ? (
                          <img src={u.picture} alt="" referrerPolicy="no-referrer" className="h-8 w-8 shrink-0 rounded-full object-cover" />
                        ) : (
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-200">
                            <UserIcon className="h-4 w-4 text-gray-500" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-[#0d3a5c]">{u.name}</p>
                          {users.filter((x) => x.name === u.name).length > 1 && (
                            <p className="truncate text-[10px] font-semibold text-[#e05a4e]">{u.email}</p>
                          )}
                          <p className="truncate text-[10px] text-gray-400">{u.lastMessageText || u.email}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className={`min-w-0 flex-1 flex-col ${isAdmin && !selectedUser ? "hidden sm:flex" : "flex"}`}>
                <div className="flex items-center justify-between gap-2 border-b border-gray-100 bg-[#0d3a5c] px-4 py-3 text-white">
                  <div className="flex min-w-0 items-center gap-2">
                    {isAdmin && (
                      <button onClick={() => setSelectedUser(null)} className="sm:hidden">
                        <ArrowLeft className="h-4 w-4" />
                      </button>
                    )}
                    <span className="truncate text-sm font-black">
                      {isAdmin ? selectedUser?.name || "Ընտրիր user" : "Աջակցություն"}
                    </span>
                  </div>
                  {convId && !activeCall && (
                    <div className="flex items-center gap-1">
                      <button onClick={() => startCall("voice")} className={iconBtn} aria-label="Զանգ"><Phone className="h-4 w-4" /></button>
                      <button onClick={() => startCall("video")} className={iconBtn} aria-label="Տեսազանգ"><Video className="h-4 w-4" /></button>
                    </div>
                  )}
                </div>

                {liveActive && (
                  <div className="flex items-center justify-between gap-2 border-b border-emerald-100 bg-emerald-50 px-3 py-2">
                    <span className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-700">
                      <span className="relative flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                      </span>
                      Ձեր տեղադրությունը կիսվում է
                    </span>
                    <button
                      onClick={stopLive}
                      className="rounded-full bg-red-500 px-3 py-1 text-[11px] font-black text-white hover:bg-red-600"
                    >
                      Կանգնեցնել
                    </button>
                  </div>
                )}

                <div className="flex-1 space-y-2 overflow-y-auto bg-slate-50 p-3">
                  {!convId && <p className="mt-10 text-center text-xs text-gray-400">Ընտրիր user ձախ ցուցակից՝ զրույցը սկսելու համար</p>}
                  {messages.map((m) => {
                    const mine = m.sender === (isAdmin ? "admin" : "user");
                    return (
                      <div key={m.id} className={`group flex items-center gap-1.5 ${mine ? "justify-end" : "justify-start"}`}>
                        {mine && (
                          <button
                            type="button"
                            onClick={() => deleteMessage(m)}
                            aria-label="Ջնջել"
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-gray-400 opacity-0 transition-opacity hover:bg-red-50 hover:text-red-600 focus-visible:opacity-100 group-hover:opacity-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {m.type === "voice" ? (
                          <VoiceBubble dataUrl={m.audioData} mine={mine} />
                        ) : m.type === "location" ? (
                          <LocationBubble
                            lat={m.lat}
                            lng={m.lng}
                            mine={mine}
                            live={m.live}
                            ended={m.ended}
                            liveUntil={m.liveUntil}
                            accuracy={m.accuracy}
                          />
                        ) : (
                          <div className={`max-w-[75%] break-words rounded-2xl px-3 py-2 text-sm ${bubble(mine)}`}>{m.text}</div>
                        )}
                      </div>
                    );
                  })}
                  {uploading && (
                    <div className="flex justify-end">
                      <div className="rounded-2xl bg-[#e05a4e]/60 px-3 py-2 text-xs text-white">Ուղարկվում է ձայնագրությունը...</div>
                    </div>
                  )}
                  <div ref={bottomRef} />
                </div>

                <form onSubmit={sendText} className="flex items-center gap-2 border-t border-gray-100 p-3">
                  <input
                    type="text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder={isRecording ? "Ձայնագրվում է... (առավելագույն 20 վրկ)" : "Գրիր հաղորդագրություն..."}
                    disabled={!convId || isRecording}
                    className="min-w-0 flex-1 rounded-full border border-gray-200 px-4 py-2 text-sm focus:border-[#e05a4e] focus:outline-none disabled:bg-gray-100"
                  />
                  <button
                    type="button"
                    onClick={() => setLocConfirm(true)}
                    disabled={!convId || isRecording || locating || liveActive}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100 text-[#0d3a5c] transition-all hover:bg-gray-200 disabled:opacity-40"
                    aria-label="Ուղարկել տեղադրություն"
                  >
                    <MapPin className={`h-4 w-4 ${locating ? "animate-pulse text-[#e05a4e]" : ""}`} />
                  </button>
                  <button
                    type="button"
                    onClick={isRecording ? stopRecording : startRecording}
                    disabled={!convId || uploading}
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all disabled:opacity-40 ${isRecording ? "animate-pulse bg-red-500 text-white" : "bg-gray-100 text-[#0d3a5c] hover:bg-gray-200"}`}
                    aria-label="Ձայնային հաղորդագրություն"
                  >
                    {isRecording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                  </button>
                  <button
                    type="submit"
                    disabled={!convId || isRecording || !text.trim()}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e05a4e] text-white transition-all hover:bg-[#c94a3f] active:scale-90 disabled:opacity-40"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}