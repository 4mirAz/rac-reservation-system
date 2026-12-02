/**
 * Pemetaan aset gambar berkualiti tinggi untuk Bilik Mesyuarat & Peralatan IT RAC
 */
export function getResourceImage(resource: {
  name?: string | null;
  type?: string | null;
  capacity?: number | null;
}): string {
  const name = (resource.name || "").toLowerCase();

  if (resource.type === "equipment") {
    if (name.includes("projector")) return "/images/eq-projector.jpg";
    if (name.includes("laptop")) return "/images/eq-laptop.jpg";
    if (name.includes("kamera") || name.includes("camera")) return "/images/eq-camera.jpg";
    if (name.includes("green")) return "/images/eq-greenscreen.jpg";
    if (name.includes("lampu") || name.includes("lighting")) return "/images/eq-lighting.jpg";
    return "/images/eq-laptop.jpg";
  }

  // Bilik Mesyuarat mengikut kapasiti / saiz
  const cap = resource.capacity || 0;
  if (cap >= 30 || name.includes("dewan") || name.includes("9") || name.includes("10")) {
    return "/images/room-hall.jpg";
  }
  if (cap >= 12 || name.includes("6") || name.includes("7") || name.includes("8")) {
    return "/images/room-boardroom.jpg";
  }
  return "/images/room-small.jpg";
}
