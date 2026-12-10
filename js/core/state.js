// Oyun durumu (State) ve dokunmatik/klavye girdisi (Controls).
// Sahneler arası paylaşılan veri. Joystick/butonlar Controls'a yazar, oyun okur.

const Controls = { x: 0, y: 0, attack: false, special: false };

const State = {};
function resetState() {
  Object.assign(State, {
    hp: 100, maxHp: 100, mp: 50, maxMp: 50,
    xp: 0, xpNext: 50, level: 1,
    inv: [], equip: {}, toast: '', toastColor: '#fff', toastT: 0,
    spFrac: 1, dead: false, zone: 0
  });
}
resetState();
