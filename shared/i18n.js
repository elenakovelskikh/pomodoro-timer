// Translations of the site, the timer Activity and the Retro timers: English (the source), Russian and German.
// A plain script (not Babel), loaded in the head before shared/ui.jsx; exposes window.I18N.
//
// The English text itself is the key: tr("Start") gives "Старт" in Russian, and any text without an
// entry stays English. {name} in a text is filled in from the second argument. An entry can also
// be an object of plural forms (Intl.PluralRules categories: one, few, many, other), chosen by the
// number in {n}; English has entries only for those.
//
// Language: the one picked in Settings, or else the browser's first language that we have, or else
// English. Kept in the browser's storage like the sound setting. Only a page whose <html> has the
// data-translated attribute is translated.
(function (root) {
  const LANGS = ["en", "ru", "de"];
  // shown in Settings in their own language, so anyone can find theirs
  const LANG_NAMES = { en: "English", ru: "Русский", de: "Deutsch" };
  const KEY = "violet-tomato-lang";

  const DICT = {
    // English needs entries only for plural forms
    en: {
      "round": { one: "round", other: "rounds" },
      "You completed {n} rounds": { one: "You completed {n} round", other: "You completed {n} rounds" },
    },
    ru: {
      // Retro timers
      "Meeting": "Встреча",
      "Speaker": "Спикер",
      "Commentator": "Комментатор",
      "Retro timers": "Таймеры для ретро",
      "Meeting timer": "Таймер встречи",
      "Speaker timer": "Таймер спикера",
      "Break timer": "Таймер перерыва",
      "Speaker time": "Время спикера",
      "{n} min": "{n} мин",
      "Time's up": "Время вышло",
      "over time · total {time}": "сверх времени · всего {time}",
      "Reset timer": "Сбросить таймер",
      "Stop": "Стоп",
      "Reset current round": "Сбросить текущий раунд",
      "Start break": "Начать перерыв",
      "Skip to break": "Перейти к перерыву",
      "Skip to meeting": "Перейти к встрече",
      "Set the timer to {n} min?": "Поставить таймер на {n} мин?",
      "This turn ends and goes into the log. The timer resets to {time} and waits for Start.": "Это выступление закончится и попадёт в журнал. Таймер сбросится на {time} и будет ждать старта.",
      "Set {n} min": "Поставить {n} мин",
      "Connecting… Until then, these timers are only on your screen.": "Подключение… Пока таймеры видны только вам.",
      "These timers are only on your screen.": "Таймеры видны только вам.",
      "Open display window to share": "Открыть окно для показа экрана",
      "Close display window": "Закрыть окно для показа",
      // modes and the timer
      "Focus": "Фокус",
      "Break": "Перерыв",
      "Long break": "Длинный перерыв",
      "Round {n}": "Раунд {n}",
      "Focus, round {n}": "Фокус, раунд {n}",
      "Focus round complete": "Раунд фокуса завершён",
      "Break complete": "Перерыв завершён",
      "Long break complete": "Длинный перерыв завершён",
      "Start": "Старт",
      "Pause": "Пауза",
      "Resume": "Продолжить",
      "Reset round": "Сбросить раунд",
      "Reset break": "Сбросить перерыв",
      "Skip round": "Пропустить раунд",
      "Skip break": "Пропустить перерыв",
      "Start long break": "Начать длинный перерыв",
      "Switch to long break": "Перейти на длинный перерыв",
      "Switch to short break": "Перейти на короткий перерыв",
      "Add another 5 min": "Добавить ещё 5 мин",
      "completed": { one: "завершён", other: "завершено" },
      "Not started": "Не начат",
      "Paused": "На паузе",
      "Done": "Готово",
      "{n} completed": "Завершено: {n}",
      // session end
      "Great job!": "Отличная работа!",
      "Nice work!": "Хорошая работа!",
      "You crushed it!": "Блестяще!",
      "Well done!": "Прекрасно!",
      "Way to go!": "Так держать!",
      "Amazing focus!": "Отличная концентрация!",
      "You completed 1 round": "Вы завершили 1 раунд",
      "You completed all {n} rounds": { one: "Вы завершили все {n} раунд", few: "Вы завершили все {n} раунда", many: "Вы завершили все {n} раундов", other: "Вы завершили все {n} раунда" },
      "Add more rounds": "Добавить раунды",
      "Set up new session": "Новая сессия",
      "Are you sure you want to set up a new session? The session log will be deleted, and this can't be undone.":
        "Точно начать новую сессию? Журнал сессии будет удалён, отменить это нельзя.",
      "Yes, set up new session": "Да, начать новую",
      "Cancel": "Отмена",
      "Press Enter to add the rounds, or Escape to cancel.": "Нажмите Enter, чтобы добавить раунды, или Escape для отмены.",
      "Number of rounds": "Количество раундов",
      "Start with": "Сначала",
      "Long break length": "Длинный перерыв",
      "Continue without a limit": "Продолжить без ограничения",
      "Add 1 round": "Добавить 1 раунд",
      "Add {n} rounds": { one: "Добавить {n} раунд", few: "Добавить {n} раунда", many: "Добавить {n} раундов", other: "Добавить {n} раунда" },
      // setup
      "Automatic Pomodoro Focus Timer": "Автоматический помодоро-таймер",
      "Press Enter to start with these settings.": "Нажмите Enter, чтобы начать с этими настройками.",
      "Start once: 25-minute focus rounds and 5-minute breaks switch automatically, each one is logged and ends with a sound alert. Every fourth round gets an optional longer break.":
        "Нажмите «Старт» один раз: 25 минут фокуса и 5 минут перерыва сменяют друг друга сами, каждый отрезок попадает в журнал и заканчивается звуковым сигналом. После каждого четвёртого раунда автоматически включается длинный перерыв, если его не отключить.",
      "15 min": "15 мин",
      "30 min": "30 мин",
      "None": "Без перерыва",
      "No limit": "Без ограничения",
      "round": { one: "раунд", few: "раунда", many: "раундов", other: "раунда" },
      "Remove a round": "Убрать раунд",
      "Add a round": "Добавить раунд",
      // Activity only
      "You completed {n} rounds": { one: "Вы завершили {n} раунд", few: "Вы завершили {n} раунда", many: "Вы завершили {n} раундов", other: "Вы завершили {n} раунда" },
      "End session": "Завершить сессию",
      "Are you sure you want to end the session? This will stop the timer for everyone and can't be undone.":
        "Точно завершить сессию? Таймер остановится у всех, отменить это нельзя.",
      "Yes, end session": "Да, завершить",
      "Connecting… Until then, this timer is only on your screen.": "Подключение… Пока таймер виден только вам.",
      "Not synced.": "Нет синхронизации.",
      "This timer is only on your screen.": "Этот таймер виден только вам.",
      "Discord didn't connect the Activity.": "Discord не подключил Activity.",
      "The sync service didn't load.": "Сервис синхронизации не загрузился.",
      "The room couldn't be opened.": "Не удалось открыть комнату.",
      "No connection to the room.": "Нет связи с комнатой.",
      "Reconnecting…": "Переподключение…",
      "Try again": "Повторить",
      // copy link (the Activity)
      "Copy app link": "Скопировать ссылку на приложение",
      "Link copied": "Ссылка скопирована",
      "Couldn't copy the link": "Не удалось скопировать ссылку",
      // settings
      "Settings": "Настройки",
      "These settings are only for you. Other participants keep their own language and theme.": "Эти настройки только для вас. У других участников останутся свои язык и тема.",
      "Language": "Язык",
      "Theme": "Тема",
      "System": "Как в системе",
      "Light": "Светлая",
      "Dark": "Тёмная",
      "Apply": "Применить",
      "Press Enter to apply the settings, or Escape to cancel.": "Нажмите Enter, чтобы применить настройки, или Escape для отмены.",
      "Sound alerts off": "Звуковые сигналы выключены",
      "Sound alerts on": "Звуковые сигналы включены",
      "(only for you)": "(только для вас)",
      "Mute sound alerts": "Выключить звуковые сигналы",
      "Unmute sound alerts": "Включить звуковые сигналы",
      // footer
      "Request a feature or report a bug": "Предложить идею или сообщить об ошибке",
      "Privacy Policy": "Политика конфиденциальности",
      "(opens in a new tab)": "(откроется в новой вкладке)",
      // About and FAQ
      "An automatic Pomodoro timer for study and coworking": "Автоматический помодоро-таймер для совместной учёбы и работы",
      "Violet Tomato runs your focus rounds and breaks back to back, so you only press Start once. Each round ends with a short sound, and every round and break goes into a session log with its start and end time.":
        "Violet Tomato запускает раунды фокуса и перерывы один за другим, так что «Старт» нужно нажать только один раз. Каждый раунд заканчивается коротким звуком, а все раунды и перерывы попадают в журнал сессии со временем начала и конца.",
      "How it works": "Как это работает",
      "Focus for 25 minutes, then take a 5-minute break. The next round starts by itself.": "25 минут фокуса, потом 5 минут перерыва. Следующий раунд начнётся сам.",
      "Every fourth round can end with a longer break of 15 or 30 minutes, or with none.": "После каждого четвёртого раунда автоматически включается длинный перерыв на 15 или 30 минут. Его можно отключить.",
      "Choose 1 to 16 rounds or no limit, and add more rounds when the session ends.": "Выберите от 1 до 16 раундов или режим без ограничения. Когда сессия закончится, можно добавить ещё.",
      "Pause, reset or skip a round at any time, or start a long break early.": "Раунд можно в любой момент поставить на паузу, сбросить или пропустить, а длинный перерыв — начать раньше.",
      "Everyone in the Activity sees the same timer, and anyone can control it.": "Все в Activity видят один и тот же таймер, и управлять им может любой.",
      "The timer keeps time in a background tab.": "Таймер идёт и в фоновой вкладке.",
      "FAQ": "Вопросы и ответы",
      "What is the Pomodoro Technique?": "Что такое техника помодоро?",
      "A way of working in short focused intervals, traditionally 25 minutes, separated by short breaks, with a longer break after every four rounds.":
        "Способ работать короткими сосредоточенными отрезками, обычно по 25 минут, с короткими перерывами между ними и длинным перерывом после каждых четырёх раундов.",
      "Why do I need breaks?": "Зачем нужны перерывы?",
      "Attention fades during long stretches of work. A short break every 25 minutes lets you rest before you're drained, so you can keep focusing for longer over the day. The timer starts the break for you, so you don't have to remember.":
        "За долгие часы работы внимание слабеет. Короткий перерыв каждые 25 минут позволяет отдохнуть до того, как закончатся силы, и дольше сохранять концентрацию в течение дня. Таймер сам начинает перерыв, так что помнить о нём не нужно.",
      "Can it help with ADHD?": "Поможет ли это при СДВГ?",
      "Many people with ADHD or AuDHD find that outside structure helps them focus and burn out less: short, clear rounds, switches that happen on their own, and a sound when it's time to change.":
        "Многим людям с СДВГ или AuDHD внешняя структура помогает сосредоточиться и меньше выгорать: короткие понятные раунды, переключения, которые происходят сами, и звук, когда пора переключиться.",
      "I'm in hyperfocus. Why should I stop?": "У меня гиперфокус. Зачем останавливаться?",
      "Hyperfocus can be productive, but it's also easy to lose track of time, skip food and water, and crash afterwards. Tension can also make your back and neck ache. To avoid that, we recommend changing position during the break, even briefly: get up if you've been sitting, or sit or lie down if you've been standing or walking. Check whether you need the bathroom, drink a glass of water or have a snack. It's also a good moment to look back at what you got done in these 25 minutes and ask yourself whether you want to keep doing the same thing in the next round. Five minutes is short, so you won't forget what you were working on and can easily pick up where you left off.":
        "Гиперфокус бывает продуктивным, но в нём легко потерять счёт времени, забыть поесть и попить, а потом остаться без сил. От напряжения могут заболеть спина и шея. Чтобы этого не случилось, советуем в перерыв поменять положение, хотя бы ненадолго: встать, если вы сидели, или сесть либо прилечь, если стояли или ходили. Проверьте, не нужно ли в туалет, выпейте стакан воды или перекусите. Это и хороший момент оглянуться на то, что удалось сделать за эти 25 минут, и спросить себя, хотите ли вы продолжать то же самое в следующем раунде. Пять минут — это недолго, так что вы не забудете, над чем работали, и легко продолжите с того же места.",
      "Can I use it with other people?": "Можно ли пользоваться им вместе с другими?",
      "Yes, that's what the Activity is for. Everyone in the voice channel sees the same timer and can start, pause or skip it, so you can study or cowork together, or simply keep each other company while you work.":
        "Да, для этого Activity и сделана. Все в голосовом канале видят один таймер и могут запускать, ставить на паузу или пропускать раунды, так что можно вместе учиться и работать или просто составлять друг другу компанию за работой.",
      "Yes. Share your screen or just this tab in a video call, and everyone sees the same timer: good for studying or coworking together, or for working alongside someone who keeps you company. If your group meets on Discord, Violet Tomato is also a Discord Activity, where everyone in the voice channel shares one timer and can control it.":
        "Да. Покажите экран или только эту вкладку в видеозвонке, и все увидят один и тот же таймер: удобно, чтобы вместе учиться и работать или заниматься своим делом рядом с кем-то, кто составляет вам компанию. Если ваша группа собирается в Discord, Violet Tomato есть и как Discord Activity: там у всех в голосовом канале один общий таймер, и управлять им может любой.",
      "Is it free? Do I need an account?": "Это бесплатно? Нужен ли аккаунт?",
      "It's free and works without an account. The session is kept only while someone is in the Activity and is deleted when the last person leaves.":
        "Это бесплатно и работает без аккаунта. Сессия хранится, только пока в Activity кто-то есть, и удаляется, когда выходит последний участник.",
      "It's free and works without an account. The log covers only the current session and is cleared when you reload or close the page. The browser only remembers your settings: sound, language and theme.":
        "Это бесплатно и работает без аккаунта. Журнал хранит только текущую сессию и очищается, если перезагрузить или закрыть страницу. В браузере запоминаются лишь ваши настройки: звук, язык и тема.",
      "Why is the sound sometimes late?": "Почему звук иногда опаздывает?",
      "If Discord is minimised or in the background, the sound can come up to a minute late. The timer itself keeps the right time.":
        "Если Discord свёрнут или в фоне, звук может прозвучать с опозданием до минуты. Сам таймер при этом считает время правильно.",
      "If this tab is in the background or the browser is minimised, the sound can come up to a minute late. The timer itself keeps the right time.":
        "Если вкладка в фоне или браузер свёрнут, звук может прозвучать с опозданием до минуты. Сам таймер при этом считает время правильно.",
    },
    de: {
      // Retro timers
      "Meeting": "Meeting",
      "Speaker": "Speaker",
      "Commentator": "Kommentar",
      "Retro timers": "Retro-Timer",
      "Meeting timer": "Meeting-Timer",
      "Speaker timer": "Speaker-Timer",
      "Break timer": "Pausen-Timer",
      "Speaker time": "Redezeit",
      "{n} min": "{n} Min.",
      "Time's up": "Zeit ist um",
      "over time · total {time}": "überzogen · gesamt {time}",
      "Reset timer": "Timer zurücksetzen",
      "Stop": "Stopp",
      "Reset current round": "Aktuelle Runde zurücksetzen",
      "Start break": "Pause starten",
      "Skip to break": "Zur Pause springen",
      "Skip to meeting": "Zum Meeting springen",
      "Set the timer to {n} min?": "Timer auf {n} Min. stellen?",
      "This turn ends and goes into the log. The timer resets to {time} and waits for Start.": "Dieser Beitrag endet und kommt ins Protokoll. Der Timer springt auf {time} und wartet auf den Start.",
      "Set {n} min": "{n} Min. einstellen",
      "Connecting… Until then, these timers are only on your screen.": "Verbinde… Bis dahin siehst nur du diese Timer.",
      "These timers are only on your screen.": "Nur du siehst diese Timer.",
      "Open display window to share": "Fenster zum Teilen öffnen",
      "Close display window": "Fenster zum Teilen schließen",
      "Focus": "Fokus",
      "Break": "Pause",
      "Long break": "Lange Pause",
      "Round {n}": "Runde {n}",
      "Focus, round {n}": "Fokus, Runde {n}",
      "Focus round complete": "Fokusrunde geschafft",
      "Break complete": "Pause vorbei",
      "Long break complete": "Lange Pause vorbei",
      "Start": "Start",
      "Pause": "Anhalten",
      "Resume": "Fortsetzen",
      "Reset round": "Runde zurücksetzen",
      "Reset break": "Pause zurücksetzen",
      "Skip round": "Runde überspringen",
      "Skip break": "Pause überspringen",
      "Start long break": "Lange Pause starten",
      "Switch to long break": "Zur langen Pause wechseln",
      "Switch to short break": "Zur kurzen Pause wechseln",
      "Add another 5 min": "Noch 5 Min. hinzufügen",
      "completed": "abgeschlossen",
      "Not started": "Nicht gestartet",
      "Paused": "Angehalten",
      "Done": "Fertig",
      "{n} completed": "{n} abgeschlossen",
      "Great job!": "Super gemacht!",
      "Nice work!": "Gute Arbeit!",
      "You crushed it!": "Stark!",
      "Well done!": "Gut gemacht!",
      "Way to go!": "Weiter so!",
      "Amazing focus!": "Toller Fokus!",
      "You completed 1 round": "Du hast 1 Runde geschafft",
      "You completed all {n} rounds": "Du hast alle {n} Runden geschafft",
      "Add more rounds": "Weitere Runden",
      "Set up new session": "Neue Session",
      "Are you sure you want to set up a new session? The session log will be deleted, and this can't be undone.":
        "Wirklich eine neue Session starten? Das Protokoll wird gelöscht, das lässt sich nicht rückgängig machen.",
      "Yes, set up new session": "Ja, neue Session",
      "Cancel": "Abbrechen",
      "Press Enter to add the rounds, or Escape to cancel.": "Drücke Enter, um die Runden hinzuzufügen, oder Escape zum Abbrechen.",
      "Number of rounds": "Anzahl der Runden",
      "Start with": "Beginnen mit",
      "Long break length": "Lange Pause",
      "Continue without a limit": "Ohne Limit weitermachen",
      "Add 1 round": "1 Runde hinzufügen",
      "Add {n} rounds": "{n} Runden hinzufügen",
      "Automatic Pomodoro Focus Timer": "Automatischer Pomodoro-Timer",
      "Press Enter to start with these settings.": "Drücke Enter, um mit diesen Einstellungen zu starten.",
      "Start once: 25-minute focus rounds and 5-minute breaks switch automatically, each one is logged and ends with a sound alert. Every fourth round gets an optional longer break.":
        "Einmal starten: 25 Minuten Fokus und 5 Minuten Pause wechseln sich von selbst ab, jeder Abschnitt wird protokolliert und endet mit einem Signalton. Nach jeder vierten Runde startet automatisch eine längere Pause, wenn du sie nicht abschaltest.",
      "15 min": "15 Min.",
      "30 min": "30 Min.",
      "None": "Keine",
      "No limit": "Kein Limit",
      "round": { one: "Runde", other: "Runden" },
      "Remove a round": "Runde entfernen",
      "Add a round": "Runde hinzufügen",
      "You completed {n} rounds": { one: "Du hast {n} Runde geschafft", other: "Du hast {n} Runden geschafft" },
      "End session": "Session beenden",
      "Are you sure you want to end the session? This will stop the timer for everyone and can't be undone.":
        "Wirklich die Session beenden? Der Timer stoppt für alle, das lässt sich nicht rückgängig machen.",
      "Yes, end session": "Ja, beenden",
      "Connecting… Until then, this timer is only on your screen.": "Verbinde… Bis dahin siehst nur du diesen Timer.",
      "Not synced.": "Nicht synchronisiert.",
      "This timer is only on your screen.": "Nur du siehst diesen Timer.",
      "Discord didn't connect the Activity.": "Discord hat die Activity nicht verbunden.",
      "The sync service didn't load.": "Der Sync-Dienst wurde nicht geladen.",
      "The room couldn't be opened.": "Der Raum ließ sich nicht öffnen.",
      "No connection to the room.": "Keine Verbindung zum Raum.",
      "Reconnecting…": "Verbinde neu…",
      "Try again": "Erneut versuchen",
      "Copy app link": "App-Link kopieren",
      "Link copied": "Link kopiert",
      "Couldn't copy the link": "Link ließ sich nicht kopieren",
      "Settings": "Einstellungen",
      "These settings are only for you. Other participants keep their own language and theme.": "Diese Einstellungen gelten nur für dich. Die anderen behalten ihre eigene Sprache und ihr eigenes Theme.",
      "Language": "Sprache",
      "Theme": "Theme",
      "System": "System",
      "Light": "Hell",
      "Dark": "Dunkel",
      "Apply": "Übernehmen",
      "Press Enter to apply the settings, or Escape to cancel.": "Drücke Enter, um die Einstellungen zu übernehmen, oder Escape zum Abbrechen.",
      "Sound alerts off": "Signaltöne aus",
      "Sound alerts on": "Signaltöne an",
      "(only for you)": "(nur für dich)",
      "Mute sound alerts": "Signaltöne ausschalten",
      "Unmute sound alerts": "Signaltöne einschalten",
      "Request a feature or report a bug": "Idee vorschlagen oder Fehler melden",
      "Privacy Policy": "Datenschutz",
      "(opens in a new tab)": "(öffnet in einem neuen Tab)",
      "An automatic Pomodoro timer for study and coworking": "Ein automatischer Pomodoro-Timer zum Lernen und Coworking",
      "Violet Tomato runs your focus rounds and breaks back to back, so you only press Start once. Each round ends with a short sound, and every round and break goes into a session log with its start and end time.":
        "Violet Tomato lässt Fokusrunden und Pausen direkt nacheinander laufen, du drückst also nur einmal auf Start. Jede Runde endet mit einem kurzen Ton, und jede Runde und Pause landet mit Start- und Endzeit im Protokoll.",
      "How it works": "So funktioniert's",
      "Focus for 25 minutes, then take a 5-minute break. The next round starts by itself.": "25 Minuten Fokus, dann 5 Minuten Pause. Die nächste Runde startet von selbst.",
      "Every fourth round can end with a longer break of 15 or 30 minutes, or with none.": "Nach jeder vierten Runde startet automatisch eine längere Pause von 15 oder 30 Minuten. Du kannst sie auch abschalten.",
      "Choose 1 to 16 rounds or no limit, and add more rounds when the session ends.": "Wähle 1 bis 16 Runden oder kein Limit, und füge am Ende weitere Runden hinzu.",
      "Pause, reset or skip a round at any time, or start a long break early.": "Halte eine Runde jederzeit an, setze sie zurück oder überspringe sie, oder starte die lange Pause früher.",
      "Everyone in the Activity sees the same timer, and anyone can control it.": "Alle in der Activity sehen denselben Timer, und alle können ihn steuern.",
      "The timer keeps time in a background tab.": "Der Timer läuft auch in einem Hintergrund-Tab weiter.",
      "FAQ": "FAQ",
      "What is the Pomodoro Technique?": "Was ist die Pomodoro-Technik?",
      "A way of working in short focused intervals, traditionally 25 minutes, separated by short breaks, with a longer break after every four rounds.":
        "Eine Arbeitsweise in kurzen konzentrierten Abschnitten, klassisch 25 Minuten, mit kurzen Pausen dazwischen und einer längeren Pause nach jeweils vier Runden.",
      "Why do I need breaks?": "Wozu Pausen?",
      "Attention fades during long stretches of work. A short break every 25 minutes lets you rest before you're drained, so you can keep focusing for longer over the day. The timer starts the break for you, so you don't have to remember.":
        "Bei langem Arbeiten lässt die Aufmerksamkeit nach. Eine kurze Pause alle 25 Minuten lässt dich ausruhen, bevor du erschöpft bist. So kannst du dich über den Tag länger konzentrieren. Der Timer startet die Pause für dich, du musst nicht daran denken.",
      "Can it help with ADHD?": "Hilft das bei ADHS?",
      "Many people with ADHD or AuDHD find that outside structure helps them focus and burn out less: short, clear rounds, switches that happen on their own, and a sound when it's time to change.":
        "Viele Menschen mit ADHS oder AuDHS merken, dass Struktur von außen ihnen hilft, sich zu konzentrieren und weniger auszubrennen: kurze, klare Runden, Wechsel, die von selbst passieren, und ein Ton, wenn es Zeit zum Wechseln ist.",
      "I'm in hyperfocus. Why should I stop?": "Ich bin im Hyperfokus. Warum aufhören?",
      "Hyperfocus can be productive, but it's also easy to lose track of time, skip food and water, and crash afterwards. Tension can also make your back and neck ache. To avoid that, we recommend changing position during the break, even briefly: get up if you've been sitting, or sit or lie down if you've been standing or walking. Check whether you need the bathroom, drink a glass of water or have a snack. It's also a good moment to look back at what you got done in these 25 minutes and ask yourself whether you want to keep doing the same thing in the next round. Five minutes is short, so you won't forget what you were working on and can easily pick up where you left off.":
        "Hyperfokus kann produktiv sein, aber man verliert dabei leicht das Zeitgefühl, vergisst Essen und Trinken und ist danach erschöpft. Von der Anspannung können auch Rücken und Nacken wehtun. Damit das nicht passiert, empfehlen wir, in der Pause die Haltung zu wechseln, auch nur kurz: Steh auf, wenn du gesessen hast, oder setz oder leg dich hin, wenn du gestanden hast oder gelaufen bist. Schau, ob du auf die Toilette musst, trink ein Glas Wasser oder iss eine Kleinigkeit. Es ist auch ein guter Moment, zurückzuschauen, was du in diesen 25 Minuten geschafft hast, und dich zu fragen, ob du in der nächsten Runde dasselbe weitermachen willst. Fünf Minuten sind kurz, du vergisst also nicht, woran du gearbeitet hast, und kannst leicht dort weitermachen, wo du aufgehört hast.",
      "Can I use it with other people?": "Kann ich ihn mit anderen nutzen?",
      "Yes, that's what the Activity is for. Everyone in the voice channel sees the same timer and can start, pause or skip it, so you can study or cowork together, or simply keep each other company while you work.":
        "Ja, genau dafür ist die Activity da. Alle im Sprachkanal sehen denselben Timer und können ihn starten, anhalten oder überspringen. So könnt ihr zusammen lernen oder arbeiten, oder euch beim Arbeiten einfach Gesellschaft leisten.",
      "Yes. Share your screen or just this tab in a video call, and everyone sees the same timer: good for studying or coworking together, or for working alongside someone who keeps you company. If your group meets on Discord, Violet Tomato is also a Discord Activity, where everyone in the voice channel shares one timer and can control it.":
        "Ja. Teile deinen Bildschirm oder nur diesen Tab in einem Videocall, dann sehen alle denselben Timer: gut zum gemeinsamen Lernen oder Coworking, oder um neben jemandem zu arbeiten, der dir Gesellschaft leistet. Wenn sich eure Gruppe auf Discord trifft: Violet Tomato gibt es auch als Discord Activity, dort teilen sich alle im Sprachkanal einen Timer und alle können ihn steuern.",
      "Is it free? Do I need an account?": "Ist er kostenlos? Brauche ich ein Konto?",
      "It's free and works without an account. The session is kept only while someone is in the Activity and is deleted when the last person leaves.":
        "Er ist kostenlos und funktioniert ohne Konto. Die Session wird nur gespeichert, solange jemand in der Activity ist, und gelöscht, wenn die letzte Person geht.",
      "It's free and works without an account. The log covers only the current session and is cleared when you reload or close the page. The browser only remembers your settings: sound, language and theme.":
        "Er ist kostenlos und funktioniert ohne Konto. Das Protokoll umfasst nur die aktuelle Session und wird geleert, wenn du die Seite neu lädst oder schließt. Im Browser werden nur deine Einstellungen gespeichert: Ton, Sprache und Theme.",
      "Why is the sound sometimes late?": "Warum kommt der Ton manchmal zu spät?",
      "If Discord is minimised or in the background, the sound can come up to a minute late. The timer itself keeps the right time.":
        "Wenn Discord minimiert oder im Hintergrund ist, kann der Ton bis zu einer Minute zu spät kommen. Der Timer selbst zählt die Zeit trotzdem richtig.",
      "If this tab is in the background or the browser is minimised, the sound can come up to a minute late. The timer itself keeps the right time.":
        "Wenn dieser Tab im Hintergrund oder der Browser minimiert ist, kann der Ton bis zu einer Minute zu spät kommen. Der Timer selbst zählt die Zeit trotzdem richtig.",
    },
  };

  const translated = () => typeof document !== "undefined" && document.documentElement.hasAttribute("data-translated");

  function browserLang() {
    const list = (typeof navigator !== "undefined" && (navigator.languages?.length ? navigator.languages : [navigator.language])) || [];
    for (const l of list) {
      const base = String(l || "").toLowerCase().split("-")[0];
      if (LANGS.includes(base)) return base;
    }
    return "en";
  }

  // "auto" (follow the browser, the default) or one of LANGS
  function choice() {
    try { const v = localStorage.getItem(KEY); if (LANGS.includes(v)) return v; } catch (err) {}
    return "auto";
  }
  function lang() {
    if (!translated()) return "en";
    const c = choice();
    return c === "auto" ? browserLang() : c;
  }
  function setChoice(c) {
    try {
      if (LANGS.includes(c)) localStorage.setItem(KEY, c);
      else localStorage.removeItem(KEY);
    } catch (err) {}
    apply();
    root.dispatchEvent?.(new Event("langchange"));
  }
  function apply() {
    if (translated()) document.documentElement.lang = lang();
  }

  const fill = (text, vars) => (vars ? text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m)) : text);
  function tr(text, vars) {
    const l = lang();
    let entry = DICT[l]?.[text];
    if (entry && typeof entry === "object") {
      const n = vars?.n ?? 1;
      entry = entry[new Intl.PluralRules(l).select(n)] ?? entry.other;
    }
    return fill(entry ?? text, vars);
  }

  apply();
  root.I18N = { LANGS, LANG_NAMES, DICT, lang, choice, setChoice, browserLang, tr };
})(typeof window !== "undefined" ? window : globalThis);
