# Гарвановото кралство (The Raven Kingdom)

Уеб стратегия за телефон и компютър: HTML, CSS и JavaScript, без сървър и без стъпка за сглобяване.

- `js/rts.js` правила на свободната игра и ботове (еднакви на всички устройства: без `Math.random`, `sin`, `cos`, `hypot`, `pow`)
- `js/rapp.js` екрани и управление, `js/net.js` игра в мрежа (Firebase Realtime Database, резервно PeerJS; правилата са в `database.rules.json`), `js/view.js` рисуване
- `js/sim.js`, `js/data.js`, `js/app.js` поход, общи данни и меню
- `tools/` скриптове, с които са подготвени рисунките

Записи в браузъра: `ravenhold_v1`, `ravenhold_battle_v1`, `ravenhold_rts_v1`, `ravenhold_mp_v1` (игра с приятели: начало + всички заповеди). Не се преименуват.
При промяна на правилата се сменят `N.ver` в `js/net.js` и `R.RULES` в `js/rts.js`, а старото поведение остава зад `S.rl`, за да се отварят старите записи.

`js/peerjs.min.js` е библиотеката PeerJS (лиценз MIT).

Звук: `js/audio.js` пуска записите от `js/snd-fx.js` (ефекти) и `js/snd-mus.js` (музика, барабани за бой, природа). Правят се с `python3 tools/sound.py <папка с .ogg>`. Основата са записи от „RPG Audio“ и „Impact Sounds“ на Kenney (kenney.nl, CC0), останалото е направено в скрипта.
