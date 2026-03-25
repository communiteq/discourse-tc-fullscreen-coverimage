import { apiInitializer } from "discourse/lib/api";

const COOKIE_NAME = "tc_coverimage_seen";

function getCookie(name) {
  const match = document.cookie.match(
    new RegExp("(?:^|; )" + name + "=([^;]*)")
  );
  return match ? decodeURIComponent(match[1]) : null;
}

function setCookie(name, value) {
  // Expires in 1 year
  const expires = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
}

export default apiInitializer("1.8.0", (api) => {
  const imageUrl = settings.cover_image;
  const triggerStr = settings.trigger_after?.trim();

  if (!imageUrl || !triggerStr) {
    return;
  }

  const triggerTime = new Date(triggerStr);
  if (isNaN(triggerTime.getTime())) {
    // Invalid date string — bail out silently
    return;
  }

  const seconds = parseInt(settings.display_seconds, 10) || 0;
  const clicks = parseInt(settings.dismiss_on_clicks, 10) || 0;
  const bgColor = settings.background_color || "#000000";

  // Use the trigger datetime string as the "version" key stored in the cookie.
  // Changing trigger_after resets everyone's seen state automatically.
  const seenKey = triggerStr;

  function shouldShow() {
    return Date.now() >= triggerTime.getTime() && getCookie(COOKIE_NAME) !== seenKey;
  }

  function buildOverlay() {
    const overlay = document.createElement("div");
    overlay.id = "tc-coverimage-overlay";

    Object.assign(overlay.style, {
      position:        "fixed",
      inset:           "0",
      zIndex:          "99999",
      display:         "flex",
      alignItems:      "center",
      justifyContent:  "center",
      backgroundColor: bgColor,
      cursor:          clicks > 0 ? "pointer" : "default",
    });

    const img = document.createElement("img");
    img.src = imageUrl;
    img.alt = "";

    Object.assign(img.style, {
      width:     "100vw",
      height:    "100vh",
      objectFit: "contain",
      display:   "block",
    });

    overlay.appendChild(img);
    return overlay;
  }

  function showOverlay() {
    // Don't stack overlays if one is already visible
    if (document.getElementById("tc-coverimage-overlay")) {
      return;
    }

    const overlay = buildOverlay();
    document.body.appendChild(overlay);

    let clickCount = 0;

    function dismiss() {
      setCookie(COOKIE_NAME, seenKey);
      if (overlay.parentNode) {
        overlay.parentNode.removeChild(overlay);
      }
    }

    if (seconds > 0) {
      setTimeout(dismiss, seconds * 1000);
    }

    if (clicks > 0) {
      overlay.addEventListener("click", () => {
        clickCount++;
        if (clickCount >= clicks) {
          dismiss();
        }
      });
    }
  }

  api.onPageChange(() => {
    if (shouldShow()) {
      showOverlay();
    }
  });
});
