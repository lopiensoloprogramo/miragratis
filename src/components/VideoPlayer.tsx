
import { useState, useEffect } from "react";

export default function VideoPlayer({
  item,
  showAd = false,
  requireClicks = false,
  isTrailer = false,
}: {
  item: string;
  showAd?: boolean;
  requireClicks?: boolean;
  isTrailer?: boolean;
}) {
  const [videoUrl, setVideoUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [clickCount, setClickCount] = useState(0);
  const [unlocked, setUnlocked] = useState(false);

  // Detector de AdBlock
  const [adBlockStatus, setAdBlockStatus] = useState<
    "checking" | "blocked" | "clear"
  >("checking");

  const [detectionAttempt, setDetectionAttempt] = useState(0);

  const MAX_CLICKS = 10;

  // Detectar tipos de video
  const isDrive = item?.startsWith("drive:");
  const driveId = isDrive ? item.replace("drive:", "") : null;

  const isYoutube = item?.startsWith("youtube:");
  const youtubeId = isYoutube ? item.replace("youtube:", "") : null;

  const isMega = item?.startsWith("mega:");
  const megaId = isMega ? item.replace("mega:", "") : null;

  // Los trailers nunca necesitan desbloqueo
  const isUnlocked = isTrailer || !requireClicks || unlocked;

  // ==========================================
  // DETECTOR ADBLOCK
  // SOLO PELICULAS Y SERIES
  // ==========================================

  useEffect(() => {
    // Si es trailer, no ejecutar el detector.
    if (!item || isTrailer) {
      setAdBlockStatus("clear");
      return;
    }

    let active = true;
    let bait: HTMLDivElement | null = null;

    setAdBlockStatus("checking");

    const timer = window.setTimeout(() => {
      if (!active) return;

      try {
        bait = document.createElement("div");

        bait.className =
          "adsbox ad-banner ad-unit ad-placement adsbygoogle";

        bait.setAttribute("aria-hidden", "true");

        bait.style.cssText = `
          position: fixed !important;
          left: -10000px !important;
          top: -10000px !important;
          width: 10px !important;
          height: 10px !important;
          pointer-events: none !important;
        `;

        document.body.appendChild(bait);

        const styles = window.getComputedStyle(bait);
        const rect = bait.getBoundingClientRect();

        const blocked =
          rect.height === 0 ||
          rect.width === 0 ||
          styles.display === "none" ||
          styles.visibility === "hidden" ||
          styles.opacity === "0";

        if (active) {
          setAdBlockStatus(blocked ? "blocked" : "clear");
        }
      } catch (error) {
        console.error("Error detectando AdBlock:", error);

        // Si falla el detector, permitir reproducir.
        if (active) {
          setAdBlockStatus("clear");
        }
      } finally {
        bait?.remove();
        bait = null;
      }
    }, 150);

    return () => {
      active = false;
      window.clearTimeout(timer);
      bait?.remove();
    };
  }, [item, detectionAttempt, isTrailer]);

  // ==========================================
  // PUBLICIDAD
  // ==========================================

  const openAddirecto = () => {
    let clicks = parseInt(localStorage.getItem("ad_clicks") || "0");

    if (clicks === 0) {
      window.open("https://omg10.com/4/10893314", "_blank");
      clicks = 1;
    } else {
      clicks++;

      if (clicks % 2 !== 0) {
        window.open("https://omg10.com/4/10893314", "_blank");
      }
    }

    localStorage.setItem("ad_clicks", clicks.toString());
  };

  // ==========================================
  // CONTROL DE LOS DIEZ CLICS
  // SOLO PELICULAS Y SERIES
  // ==========================================

  const handlePlayerClick = () => {
    if (isTrailer) return;

    if (unlocked || adBlockStatus !== "clear") return;

    if (showAd) {
      openAddirecto();
    }

    const nextClick = clickCount + 1;

    setClickCount(nextClick);

    if (nextClick >= MAX_CLICKS) {
      setUnlocked(true);
    }
  };

  // Reiniciar al cambiar de contenido
  useEffect(() => {
    setClickCount(0);
    setUnlocked(false);
  }, [item]);

  // ==========================================
  // CARGAR VIDEO
  // ==========================================

  const getVideoUrl = async (item: string) => {
    try {
      const res = await fetch(
        `https://us-central1-miragratis.cloudfunctions.net/getVideoUrl?item=${encodeURIComponent(item)}`
      );

      const data = await res.json();

      return data.url;
    } catch (err) {
      console.error("Error obteniendo video:", err);
      return "";
    }
  };

  useEffect(() => {
    if (!item) {
      setLoading(false);
      return;
    }

    if (isDrive || isYoutube || isMega) {
      setLoading(false);
      return;
    }

    let active = true;

    const load = async () => {
      setLoading(true);
      setVideoUrl("");

      const url = await getVideoUrl(item);

      if (active) {
        setVideoUrl(url);
        setLoading(false);
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [item]);

  const progress = (clickCount / MAX_CLICKS) * 100;
  const circumference = 264;

  // ==========================================
  // PERMITIR REPRODUCCION
  // ==========================================

  const canPlay =
    (isTrailer || adBlockStatus === "clear") && isUnlocked;

  return (
    <div className="w-full aspect-[16/8] md:aspect-[16/8] bg-black rounded-lg overflow-hidden relative">

      {/* COMPROBANDO ADBLOCK */}
      {!isTrailer && adBlockStatus === "checking" && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black text-white p-6 text-center">

          <div className="w-10 h-10 border-4 border-gray-600 border-t-red-500 rounded-full animate-spin mb-4" />

          <p className="font-semibold text-sm">
            Comprobando el reproductor...
          </p>

          <p className="text-xs text-gray-400 mt-2">
            Un momento, por favor.
          </p>

        </div>
      )}

      {/* BLOQUEO POR ADBLOCK */}
      {!isTrailer && adBlockStatus === "blocked" && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black text-white p-5 text-center">

          <div className="w-16 h-16 rounded-full bg-red-500/15 flex items-center justify-center mb-4">

            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="w-9 h-9 text-red-500"
            >
              <path d="M12 9v4" />
              <path d="M12 17h.01" />
              <path d="M10.3 3.9 2.5 17.4a2 2 0 0 0 1.7 3h15.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
            </svg>

          </div>

          <h3 className="text-lg font-bold text-red-500 mb-2">
            ¡Bloqueador de anuncios detectado!
          </h3>

          <p className="text-sm text-gray-300 max-w-sm mb-5">
            Para ver este contenido necesitas desactivar tu bloqueador de
            anuncios en MiraGratis.
            <br /><br />
            Después de desactivarlo, pulsa el botón para volver a comprobar.
          </p>

          <button
            onClick={() => setDetectionAttempt((prev) => prev + 1)}
            className="bg-red-600 hover:bg-red-700 text-white font-semibold px-6 py-3 rounded-lg transition active:scale-95"
          >
            Ya lo desactivé.
          </button>

          <p className="text-xs text-gray-500 mt-4">
            Gracias por apoyar a MiraGratis ❤️
          </p>

        </div>
      )}

      {/* BLOQUEO DE REPRODUCCION */}
      {/* SOLO PELICULAS Y SERIES, NUNCA TRAILERS */}
      {!isTrailer &&
        adBlockStatus === "clear" &&
        requireClicks &&
        !unlocked && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black text-white">

            <button
              onClick={handlePlayerClick}
              className="flex flex-col items-center justify-center gap-3 active:scale-95 transition-transform"
            >

              <div className="relative w-24 h-24">

                <svg
                  viewBox="0 0 100 100"
                  className="w-full h-full -rotate-90"
                >

                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke="#404040"
                    strokeWidth="6"
                  />

                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke="#ef4444"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={
                      circumference - (progress / 100) * circumference
                    }
                    className="transition-all duration-300"
                  />

                </svg>

                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-2xl font-bold">
                    {clickCount}/{MAX_CLICKS}
                  </span>
                </div>

              </div>

              <span className="text-sm font-semibold">
                {clickCount === 0
                  ? "Presiona para reproducir"
                  : clickCount === 5
                  ? "¡Último clic!"
                  : "Preparando video..."}
              </span>

              <span className="text-xs text-gray-400">
                {`Progreso: ${clickCount} de 10`}
              </span>

            </button>

          </div>
        )}

      {/* YOUTUBE */}
      {canPlay && isYoutube && youtubeId && (
        <iframe
          key={youtubeId}
          src={`https://www.youtube.com/embed/${youtubeId}`}
          className="w-full h-full"
          allow="autoplay; encrypted-media"
          allowFullScreen
        />
      )}

      {/* DRIVE */}
      {canPlay && isDrive && driveId && (
        <iframe
          key={driveId}
          src={`https://drive.google.com/file/d/${driveId}/preview`}
          className="w-full h-full"
          allow="autoplay"
          allowFullScreen
        />
      )}

      {/* MEGA */}
      {canPlay && isMega && megaId && (
        <iframe
          key={megaId}
          src={`https://mega.nz/embed/${megaId}`}
          className="w-full h-full"
          allow="autoplay"
          allowFullScreen
        />
      )}

      {/* BUNNY / MP4 */}
      {canPlay && !isDrive && !isYoutube && !isMega && videoUrl && (
        <video
          key={videoUrl}
          controls
          autoPlay
          className="w-full h-full"
        >
          <source src={videoUrl} type="video/mp4" />
        </video>
      )}

      {/* ERROR */}
      {canPlay &&
        !loading &&
        !isDrive &&
        !isYoutube &&
        !isMega &&
        !videoUrl && (
          <div className="absolute inset-0 flex items-center justify-center text-white">
            Video no disponible
          </div>
        )}

      {/* LOADER */}
      {canPlay && loading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-gray-600 border-t-white rounded-full animate-spin"></div>
        </div>
      )}

    </div>
  );
}
