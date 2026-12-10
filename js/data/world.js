// Dünya sabitleri ve izometrik projeksiyon.
// İzometrik projeksiyon: oyun mantığı düz (üstten) 2D uzayda çalışır, sadece çizim izometriktir.
const iso = (x, y) => ({ x: x - y, y: (x + y) / 2 });
const TILE = 32, MAP_N = 40;
