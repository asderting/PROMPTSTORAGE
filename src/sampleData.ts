import type { Scene } from "./types";
import { uid } from "./utils";

/**
 * Minimal starter data so the app isn't empty on first launch.
 * Uses no preview images (users can upload their own).
 */
export function createSampleScenes(): Scene[] {
  const now = Date.now();
  const make = (
    title: string,
    character: string,
    tag: string,
    subject: string,
    clothing: string,
    lighting: string,
    poses: Array<[string, string]>,
    offsetMinutes = 0
  ): Scene => {
    const ts = now - offsetMinutes * 60_000;
    return {
      id: uid("s_"),
      title,
      character,
      tags: [tag],
      mainPrompt: { subject, clothing, lighting },
      poses: poses.map(([ptitle, prompt], idx) => ({
        id: uid("p_"),
        title: ptitle,
        prompt,
        createdAt: ts + idx,
        updatedAt: ts + idx,
      })),
      createdAt: ts,
      updatedAt: ts,
    };
  };

  return [
    make(
      "Apartment Night",
      "Lana",
      "Indoor",
      "Beautiful young woman, long brown hair, realistic face, fit body, seductive expression",
      "Black lace lingerie, no accessories",
      "Dim warm apartment lighting, practical lamps, soft shadows",
      [
        ["Lying on Bed", "Lying on her stomach on the bed, legs bent at the knees, looking forward"],
        ["Sitting Look", "Sitting on the bed, one leg up, elbow resting on knee, looking at camera"],
        ["Kneeling Back", "Kneeling on the bed, back arched, looking back over shoulder"],
        ["Standing Window", "Standing by the window, one hand on the glass, looking outside"],
        ["Leaning Forward", "Leaning forward on the bed, hands on bed, looking up"],
        ["Side Lying", "Lying on her side, propped up on one elbow, top leg slightly bent"],
        ["Standing Arms Up", "Standing in the middle of the room, arms raised above head"],
      ],
      0
    ),
    make(
      "Morning Light",
      "Lana",
      "Bedroom",
      "Beautiful young woman, long brown hair, soft morning expression",
      "White cotton tank top and shorts",
      "Warm golden morning sun coming through sheer curtains",
      [
        ["Stretching", "Sitting up in bed stretching arms overhead, eyes closed, gentle smile"],
        ["Coffee Pose", "Holding a coffee mug with both hands, looking out the window"],
        ["Reading", "Lying on her stomach reading a book, feet up in the air"],
      ],
      60
    ),
    make(
      "Poolside Day",
      "Lana",
      "Outdoor",
      "Beautiful young woman, wet hair, relaxed summer vibe",
      "Black bikini",
      "Bright midday sun, clear blue sky, soft pool reflections",
      [
        ["Edge Sit", "Sitting on the edge of the pool, legs in water, looking up"],
        ["Walking Out", "Walking out of the pool, hair back, water dripping"],
        ["Lounger", "Lying back on a pool lounger, sunglasses on"],
      ],
      180
    ),
  ];
}
