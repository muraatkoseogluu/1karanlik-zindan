// Oyun durumu (State) ve dokunmatik/klavye girdisi (Controls).
// Sahneler arası paylaşılan veri. Joystick/butonlar Controls'a yazar, oyun okur.

// flaskHp / flaskMp: iksir düğmesine basıldı (tek seferlik; oyun okuyunca sıfırlar)
const Controls = { x: 0, y: 0, attack: false, special: false, flaskHp: false, flaskMp: false };

const State = {};
function resetState() {
  Object.assign(State, {
    hp: 100, maxHp: 100, mp: 50, maxMp: 50,
    xp: 0, xpNext: 50, level: 1,
    inv: [], equip: {}, toast: '', toastColor: '#fff', toastT: 0,
    spFrac: 1, dead: false, zone: 0,
    flask: { hp: BAL.flaskMax, mp: BAL.flaskMax },   // iksir şarjları (ondalıklı: 2.5 = 2 dolu + yarım)
    flaskT: { hp: 0, mp: 0 }                          // içilen iksirin kalan etki süresi
  });
}
resetState();
