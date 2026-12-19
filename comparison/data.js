window.bench = {
  "tasks": [
    {
      "id": "01_REFERENCE",
      "short": "Reference",
      "title": "Video to Remotion",
      "film": "TokenMeter",
      "seconds": 10,
      "at": 151,
      "why": "All three caught the 11-frame error and the $999 price. High came closest to the source across 300 frames. For an editable calculator with prices derived from inputs, XHigh offers a useful trade-off.",
      "picks": [
        0
      ],
      "verdict": "Helium High",
      "brief": "Rebuild the first ten seconds of the supplied TokenMeter screen recording as an editable Remotion component. Use React markup for the controls, chart and labels. Do not embed reference pixels or play back the source in the result. Match all on-screen changes, including transient states, to the nearest frame. The reference is 1280 × 800 at 30 fps. For a 1920 × 1080 master, preserve the complete UI height and center the design. Export a named TokenMeter component from TokenMeter.tsx. Use only React and Remotion imports. Treat displayed prices as demo data.",
      "runs": [
        {
          "model": "gemini-helium-high",
          "label": "Helium High",
          "key": "01_REFERENCE__gemini-helium-high",
          "seconds": null,
          "checks": "SSIM 0.913 · 11/11 alert frames · TS passed",
          "size": "31.6 kB",
          "visual": 5,
          "timing": 5,
          "note": "The header, chart and spacing stay closest to the original. Four clean cuts preserve the glitch and recovery. Each state stores its own demo values, so changing a rate means editing several rows.",
          "video": "video/01_REFERENCE__gemini-helium-high.mp4",
          "poster": "frames/01_REFERENCE__gemini-helium-high/poster.jpg",
          "sheet": "frames/01_REFERENCE__gemini-helium-high/sheet.jpg",
          "source": "runs/01_REFERENCE__gemini-helium-high/TokenMeter.tsx"
        },
        {
          "model": "gemini-helium-xhigh",
          "label": "Helium XHigh",
          "key": "01_REFERENCE__gemini-helium-xhigh",
          "seconds": null,
          "checks": "SSIM 0.884 · 11/11 alert frames · TS passed",
          "size": "38.9 kB",
          "visual": 4,
          "timing": 5,
          "note": "A clear keyframe table separates the temporary price override from calculated costs. The header stops at the design edges and several controls shift slightly, lowering the visual match.",
          "video": "video/01_REFERENCE__gemini-helium-xhigh.mp4",
          "poster": "frames/01_REFERENCE__gemini-helium-xhigh/poster.jpg",
          "sheet": "frames/01_REFERENCE__gemini-helium-xhigh/sheet.jpg",
          "source": "runs/01_REFERENCE__gemini-helium-xhigh/TokenMeter.tsx"
        },
        {
          "model": "gemini-4-neon-high",
          "label": "Neon High",
          "key": "01_REFERENCE__gemini-4-neon-high",
          "seconds": null,
          "checks": "SSIM 0.813 · 11/11 alert frames · TS passed",
          "size": "42.8 kB",
          "visual": 4,
          "timing": 5,
          "note": "The timeline and pricing functions are easy to extend. The alert lands exactly, but the chart, icons and bottom panel sit farther from their positions in the source.",
          "video": "video/01_REFERENCE__gemini-4-neon-high.mp4",
          "poster": "frames/01_REFERENCE__gemini-4-neon-high/poster.jpg",
          "sheet": "frames/01_REFERENCE__gemini-4-neon-high/sheet.jpg",
          "source": "runs/01_REFERENCE__gemini-4-neon-high/TokenMeter.tsx"
        }
      ]
    },
    {
      "id": "02_SVG",
      "short": "SVG",
      "title": "Animated SVG",
      "film": "Deep sea",
      "seconds": 10,
      "at": 114,
      "why": "High pairs a readable silhouette with a convincing bell contraction and delayed tentacle motion. All 870 tracks close on their starting values. XHigh adds intricate light and foliage, with one broken outline in the original.",
      "picks": [
        0
      ],
      "verdict": "Helium High",
      "brief": "Draw a seamless ten-second animated editorial illustration of a tiny golden yellow bathyscaphe encountering a giant luminous coral jellyfish in the deep blue sea. Give both subjects a strong silhouette. Include swaying kelp, schools of fish at different depths, bubbles, light shafts and secondary motion tied to the bell's contractions. Return a self-contained, editable, layered 1920 × 1080 SVG with named groups, native SMIL and no scripts or linked assets. Every animated value must loop exactly at ten seconds.",
      "runs": [
        {
          "model": "gemini-helium-high",
          "label": "Helium High",
          "key": "02_SVG__gemini-helium-high",
          "seconds": 422.95,
          "checks": "99 groups · 870 SMIL tracks",
          "size": "851.8 kB",
          "visual": 5,
          "timing": 5,
          "note": "The searchlight leads straight to the glowing bell. Fine tendrils lag behind each pulse, and the large kelp shapes frame the encounter without hiding the sub. All 870 tracks close.",
          "video": "video/02_SVG__gemini-helium-high.mp4",
          "poster": "frames/02_SVG__gemini-helium-high/poster.jpg",
          "sheet": "frames/02_SVG__gemini-helium-high/sheet.jpg",
          "source": "runs/02_SVG__gemini-helium-high/dive.svg"
        },
        {
          "model": "gemini-helium-xhigh",
          "label": "Helium XHigh",
          "key": "02_SVG__gemini-helium-xhigh",
          "seconds": 543.09,
          "checks": "180 groups · 939 SMIL tracks · 1 path error",
          "size": "1080.8 kB",
          "visual": 5,
          "timing": 5,
          "note": "The strongest shafts of light and most detailed foliage. All 939 tracks close. Chrome drops part of a seabed stroke because one Bézier command is incomplete. A separate download fixes that stroke.",
          "video": "video/02_SVG__gemini-helium-xhigh.mp4",
          "poster": "frames/02_SVG__gemini-helium-xhigh/poster.jpg",
          "sheet": "frames/02_SVG__gemini-helium-xhigh/sheet.jpg",
          "source": "runs/02_SVG__gemini-helium-xhigh/dive.svg"
        },
        {
          "model": "gemini-4-neon-high",
          "label": "Neon High",
          "key": "02_SVG__gemini-4-neon-high",
          "seconds": 710.6,
          "checks": "62 groups · 285 SMIL tracks",
          "size": "727.3 kB",
          "visual": 4,
          "timing": 4,
          "note": "The finely drawn sub and broad pink bell read well against an open sea. Three fish layers wrap across repeated artwork. The loop looks continuous, although those three translations reset to different values.",
          "video": "video/02_SVG__gemini-4-neon-high.mp4",
          "poster": "frames/02_SVG__gemini-4-neon-high/poster.jpg",
          "sheet": "frames/02_SVG__gemini-4-neon-high/sheet.jpg",
          "source": "runs/02_SVG__gemini-4-neon-high/dive.svg"
        }
      ]
    },
    {
      "id": "03_PRODUCT",
      "short": "Product",
      "title": "Product launch",
      "film": "Hush",
      "seconds": 10,
      "at": 137,
      "why": "Neon gives each kind of noise a distinct graphic treatment, then makes the cleanup easy to follow. XHigh builds the most convincing editor. High delivered a clear first cut in just under four minutes.",
      "picks": [
        2
      ],
      "verdict": "Neon High",
      "brief": "Design a ten-second SaaS launch film for a fictional audio editor called Hush. Show the problem through kinetic typography, a real-looking waveform and a cursor enabling noise removal, followed by a clear visual before/after and a confident brand lockup. Art direction: expressive Swiss typography, hot orange and rich black, tactile off-white. Make all motion original. Deliver one local standalone index.html with inline CSS/JS and no remote dependencies. Draw at 1920 × 1080 scaled to fit. Support both automatic looping and a deterministic window.seek(seconds) that freezes the timeline for capture.",
      "runs": [
        {
          "model": "gemini-helium-high",
          "label": "Helium High",
          "key": "03_PRODUCT__gemini-helium-high",
          "seconds": 220.61,
          "checks": "Autoplay · Freeze · Reseek",
          "size": "68.6 kB",
          "visual": 4,
          "timing": 4,
          "note": "A compact edit with a clear click and a restrained final mark. The repeated waveform lobes feel stylized. The comparison sweeps through center quickly, giving the viewer less time to read both states.",
          "video": "video/03_PRODUCT__gemini-helium-high.mp4",
          "poster": "frames/03_PRODUCT__gemini-helium-high/poster.jpg",
          "sheet": "frames/03_PRODUCT__gemini-helium-high/sheet.jpg",
          "source": "runs/03_PRODUCT__gemini-helium-high/index.html"
        },
        {
          "model": "gemini-helium-xhigh",
          "label": "Helium XHigh",
          "key": "03_PRODUCT__gemini-helium-xhigh",
          "seconds": 408.87,
          "checks": "Autoplay · Freeze · Reseek",
          "size": "90.0 kB",
          "visual": 5,
          "timing": 4,
          "note": "The irregular peaks, spectrum and moving noise floor make the editor feel real. Strong contrast carries into the final wipe. Some fine labels and status changes compete with the click.",
          "video": "video/03_PRODUCT__gemini-helium-xhigh.mp4",
          "poster": "frames/03_PRODUCT__gemini-helium-xhigh/poster.jpg",
          "sheet": "frames/03_PRODUCT__gemini-helium-xhigh/sheet.jpg",
          "source": "runs/03_PRODUCT__gemini-helium-xhigh/index.html"
        },
        {
          "model": "gemini-4-neon-high",
          "label": "Neon High",
          "key": "03_PRODUCT__gemini-4-neon-high",
          "seconds": 571.02,
          "checks": "Autoplay · Freeze · Reseek",
          "size": "78.8 kB",
          "visual": 5,
          "timing": 5,
          "note": "Hum, hiss and static each get their own moving texture. The orange noise visibly recedes from the waveform, a centered wipe makes the change legible, and the logo gets a clean hold.",
          "video": "video/03_PRODUCT__gemini-4-neon-high.mp4",
          "poster": "frames/03_PRODUCT__gemini-4-neon-high/poster.jpg",
          "sheet": "frames/03_PRODUCT__gemini-4-neon-high/sheet.jpg",
          "source": "runs/03_PRODUCT__gemini-4-neon-high/index.html"
        }
      ]
    },
    {
      "id": "04_ATTENTION",
      "short": "Attention",
      "title": "Technical explainer",
      "film": "Self-attention",
      "seconds": 15,
      "at": 323,
      "why": "XHigh makes the arithmetic editable and shows why “boat” changes the meaning of “bank.” Neon is easier to read at 720p. Its scores and weights are supplied separately from the query and key bars.",
      "picks": [
        1
      ],
      "verdict": "Helium XHigh",
      "brief": "Explain one head of transformer self-attention in 15 seconds. Use a short example sentence, query/key comparisons, illustrative normalized weights and a value mixture. Show why a token gains context, timing callouts to follow a visible path through the mechanism. Keep the text readable at 720p. Dark navy technical drawing, lilac, pistachio and white. Deliver one local standalone index.html with inline CSS/JS and no remote dependencies. Draw at 1920 × 1080 scaled to fit. Support both automatic looping and a deterministic window.seek(seconds) that freezes the timeline for capture.",
      "runs": [
        {
          "model": "gemini-helium-high",
          "label": "Helium High",
          "key": "04_ATTENTION__gemini-helium-high",
          "seconds": null,
          "checks": "Autoplay · Freeze · Reseek",
          "size": "56.9 kB",
          "visual": 4,
          "timing": 4,
          "note": "The example links “it” to “key” with a computed 58% weight. The flow into the sum is easy to trace. Six columns and four small feature readouts take time to parse at 720p.",
          "video": "video/04_ATTENTION__gemini-helium-high.mp4",
          "poster": "frames/04_ATTENTION__gemini-helium-high/poster.jpg",
          "sheet": "frames/04_ATTENTION__gemini-helium-high/sheet.jpg",
          "source": "runs/04_ATTENTION__gemini-helium-high/index.html"
        },
        {
          "model": "gemini-helium-xhigh",
          "label": "Helium XHigh",
          "key": "04_ATTENTION__gemini-helium-xhigh",
          "seconds": null,
          "checks": "Autoplay · Freeze · Reseek",
          "size": "68.9 kB",
          "visual": 4,
          "timing": 5,
          "note": "Five word columns lead from query products to a 60% weight on “boat.” The before and after bars resolve the ambiguity. The full computation is connected, though secondary labels are small.",
          "video": "video/04_ATTENTION__gemini-helium-xhigh.mp4",
          "poster": "frames/04_ATTENTION__gemini-helium-xhigh/poster.jpg",
          "sheet": "frames/04_ATTENTION__gemini-helium-xhigh/sheet.jpg",
          "source": "runs/04_ATTENTION__gemini-helium-xhigh/index.html"
        },
        {
          "model": "gemini-4-neon-high",
          "label": "Neon High",
          "key": "04_ATTENTION__gemini-4-neon-high",
          "seconds": null,
          "checks": "Autoplay · Freeze · Reseek",
          "size": "64.0 kB",
          "visual": 5,
          "timing": 5,
          "note": "The strongest 720p explanation, with plain-language captions and a clear 82% river-plus-flooded cue. The final mixture is computed. Changing the query or keys will not recalculate its scores or weights.",
          "video": "video/04_ATTENTION__gemini-4-neon-high.mp4",
          "poster": "frames/04_ATTENTION__gemini-4-neon-high/poster.jpg",
          "sheet": "frames/04_ATTENTION__gemini-4-neon-high/sheet.jpg",
          "source": "runs/04_ATTENTION__gemini-4-neon-high/index.html"
        }
      ]
    },
    {
      "id": "05_WEBGL",
      "short": "WebGL",
      "title": "Cinematic WebGL",
      "film": "Eclipse",
      "seconds": 10,
      "at": 180,
      "why": "XHigh makes the forward movement easiest to feel. Near rocks slide past distant ridges, broken gold reflections follow the waves, and the sky keeps its stars. High is an excellent warmer alternative.",
      "picks": [
        1
      ],
      "verdict": "Helium XHigh",
      "brief": "Build a cinematic 10-second original WebGL short. A camera glides low over a rippling alien ocean at dusk toward a colossal black solar eclipse. Glowing gold corona, distant mountain silhouettes, depth haze, reflections, faint stars. Make it feel like a shot from a science-fiction film with parallax and natural light. Pure WebGL and GLSL, no static image, imported models, visible UI or text. Deliver one local standalone index.html with inline CSS/JS and no remote dependencies. Draw at 1920 × 1080 scaled to fit. Support both automatic playback and deterministic window.seek(seconds) that freezes the timeline for capture.",
      "runs": [
        {
          "model": "gemini-helium-high",
          "label": "Helium High",
          "key": "05_WEBGL__gemini-helium-high",
          "seconds": null,
          "checks": "Autoplay · Freeze · Reseek",
          "size": "51.9 kB",
          "visual": 5,
          "timing": 5,
          "note": "A low camera, textured foreground swells and a soft amber corona give the shot real weight. The sharp coastal spires move toward the edges and clear the horizon as the camera advances.",
          "video": "video/05_WEBGL__gemini-helium-high.mp4",
          "poster": "frames/05_WEBGL__gemini-helium-high/poster.jpg",
          "sheet": "frames/05_WEBGL__gemini-helium-high/sheet.jpg",
          "source": "runs/05_WEBGL__gemini-helium-high/index.html"
        },
        {
          "model": "gemini-helium-xhigh",
          "label": "Helium XHigh",
          "key": "05_WEBGL__gemini-helium-xhigh",
          "seconds": null,
          "checks": "Autoplay · Freeze · Reseek",
          "size": "51.3 kB",
          "visual": 5,
          "timing": 5,
          "note": "The dark water separates the bright reflection from the sky. Moving sea stacks, fine rays around the eclipse and distant ridges hold up throughout the shot. The most convincing depth of the three.",
          "video": "video/05_WEBGL__gemini-helium-xhigh.mp4",
          "poster": "frames/05_WEBGL__gemini-helium-xhigh/poster.jpg",
          "sheet": "frames/05_WEBGL__gemini-helium-xhigh/sheet.jpg",
          "source": "runs/05_WEBGL__gemini-helium-xhigh/index.html"
        },
        {
          "model": "gemini-4-neon-high",
          "label": "Neon High",
          "key": "05_WEBGL__gemini-4-neon-high",
          "seconds": null,
          "checks": "Autoplay · Freeze · Reseek · CLI timeout",
          "size": "39.4 kB",
          "visual": 3,
          "timing": 4,
          "note": "The water and gold haze work well, but stepped mountain edges and small gaps above peaks distract in motion. The session timed out. The saved HTML still played and returned repeatable frames.",
          "video": "video/05_WEBGL__gemini-4-neon-high.mp4",
          "poster": "frames/05_WEBGL__gemini-4-neon-high/poster.jpg",
          "sheet": "frames/05_WEBGL__gemini-4-neon-high/sheet.jpg",
          "source": "runs/05_WEBGL__gemini-4-neon-high/index.html"
        }
      ]
    }
  ],
  "quota": "The shared account went from 61% to 56% remaining for the week and from 96% to 80% for the five-hour window. Concurrent use can affect both numbers. Individual quota changes are unavailable.",
  "summary": "Start with Helium High for matching footage or building an SVG loop. I would use XHigh for a technical explainer with editable math or for a cinematic shader, and Neon High for the Hush launch film. Fourteen sessions finished normally. Neon’s WebGL session timed out, but its saved HTML rendered the full shot."
};
