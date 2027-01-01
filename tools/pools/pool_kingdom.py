# -*- coding: utf-8 -*-
# Step 2 of the point system, chapter 1 (the Kingdom): bigger pools and other wordings, in English and Bulgarian
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from poolkit import Pool

P = Pool('content/generated/Rome/Kingdom', 'Kingdom')

# ---- other wordings of quiz questions: (file, index, en question, bg question, en options|None, bg options|None, correct|None)
P.variant('easy_batch1', 7, 'What happened in 753 BC, according to the official Roman date?', 'Какво се случило през 753 г. пр.н.е. според официалната римска дата?',
  ['Rome was founded', 'The last king was driven out', 'The Gauls sacked Rome', 'Ostia was founded'],
  ['Основан бил Рим', 'Прогонен бил последният цар', 'Галите разграбили Рим', 'Основана била Остия'], 0)
P.variant('easy_batch1', 6, 'Which king held Rome\'s first census, a count of citizens?', 'Кой цар провел първото римско преброяване на гражданите (census)?',
  ['Servius Tullius', 'Numa Pompilius', 'Romulus', 'Ancus Marcius'], ['Сервий Тулий', 'Нума Помпилий', 'Ромул', 'Анк Марций'], 0)
P.variant('easy_batch1', 4, 'What was the bundle of rods around an axe, carried ahead of Rome\'s kings, called?', 'Как се наричал снопът пръчки около брадва, носен пред римските царе?',
  ['The fasces', 'The curia', 'The Lupercal', 'The Regia'], ['Фасции (*fasces*)', 'Курия (*curia*)', 'Луперкал', 'Регия (*Regia*)'], 0)
P.variant('easy_batch2', 2, 'What was the great drain that dried the marshy valley between Rome\'s hills called?', 'Как се наричал големият канал, който отводнил блатистата долина между хълмовете на Рим?',
  ['The Cloaca Maxima', 'The Circus Maximus', 'The Pons Sublicius', 'The Lapis Niger'], ['*Cloaca Maxima*', '*Circus Maximus*', '*Pons Sublicius*', '*Lapis Niger*'], 0)
P.variant('easy_batch2', 9, 'Who guarded Rome\'s sacred fire?', 'Кой пазел свещения огън на Рим?',
  ['The Vestal Virgins', 'The lictors', 'The augurs', 'The patricians'], ['Весталките', 'Ликторите', 'Авгурите', 'Патрициите'], 0)
P.variant('easy_batch3', 0, 'What did Ancus Marcius found at the mouth of the Tiber?', 'Какво основал Анк Марций в устието на Тибър?',
  ['The port of Ostia', 'The town of Alba Longa', 'The Circus Maximus', 'The temple of Jupiter'], ['Пристанището Остия', 'Град Алба Лонга', '*Circus Maximus*', 'Храма на Юпитер'], 0)
P.variant('easy_batch3', 5, 'In the traditional story, what did Lucius Junius Brutus do in 509 BC?', 'Според преданието какво направил Луций Юний Брут през 509 г. пр.н.е.?',
  ['He led the revolt that drove out the last king', 'He founded the port of Ostia', 'He held the bridge against Lars Porsenna', 'He held Rome\'s first census'],
  ['Оглавил въстанието, което прогонило последния цар', 'Основал пристанището Остия', 'Удържал моста срещу Ларс Порсена', 'Провел първото римско преброяване'], 0)
P.variant('easy_batch3', 6, 'In the legend, whose sons were Romulus and Remus?', 'Според легендата чии синове били Ромул и Рем?',
  ['Rhea Silvia\'s and the god Mars\'s', 'Amulius\'s and Faustulus\'s', 'Lucretia\'s and Collatinus\'s', 'Numa\'s and the goddess Vesta\'s'],
  ['На Рея Силвия и бог Марс', 'На Амулий и Фаустул', 'На Лукреция и Колатин', 'На Нума и богинята Веста'], 0)
P.variant('easy_batch3', 8, 'Where, in the legend, did a she-wolf suckle the twins?', 'Къде според легендата вълчицата откърмила близнаците?',
  ['In a cave called the Lupercal', 'On the Capitoline Hill', 'In the temple of Vesta', 'At Alba Longa'], ['В пещера, наречена Луперкал', 'На Капитолийския хълм', 'В храма на Веста', 'В Алба Лонга'], 0)
P.variant('medium_batch1', 2, 'Quirinus, a god Romans worshipped, was said to be which founder?', 'Квирин, бог, почитан от римляните, се смятал за кой основател?',
  ['Romulus, after he vanished in a storm', 'Aeneas, after he reached Italy', 'Numa, after his death', 'Brutus, after the revolt'],
  ['Ромул, след като изчезнал по време на буря', 'Еней, след като стигнал до Италия', 'Нума, след смъртта си', 'Брут, след въстанието'], 0)
P.variant('medium_batch2', 1, 'Which Roman emperor was also a keen historian of the Etruscans?', 'Кой римски император бил и запален историк на етруските?',
  ['Claudius', 'Augustus', 'Nero', 'Hadrian'], ['Клавдий', 'Август', 'Нерон', 'Адриан'], 0)
P.variant('medium_batch2', 3, 'Aeneas, whom later Romans saw as an ancestor of Romulus, fled the fall of which city?', 'Еней, когото по-късните римляни смятали за предшественик на Ромул, избягал при падането на кой град?',
  ['Troy', 'Carthage', 'Athens', 'Alba Longa'], ['Троя', 'Картаген', 'Атина', 'Алба Лонга'], 0)

# ---- new hard questions (single answer)
P.question(3, 'how-reliable',
  'What was the rex sacrorum, a priest the Republic kept?', 'Какво бил *rex sacrorum* – жрец, запазен от Републиката?',
  ['The "king of sacred rites", perhaps a last echo of the old kings', 'The chief priest who guarded the sacred fire', 'A king elected for one year in wartime', 'The senator who served as interrex'],
  ['„Цар на свещените обреди“ – може би последен отзвук от старите царе', 'Върховният жрец, който пазел свещения огън', 'Цар, избиран за една година по време на война', 'Сенаторът, който служел като интеррекс'], 0,
  'The Republic hated the word rex, yet kept a priest with that title for certain rites.', 'Републиката мразела думата *rex*, но запазила жрец с тази титла за някои обреди.',
  'The Republic kept a priest called the "king of sacred rites" (*rex sacrorum*), perhaps a last echo of the old kings.')
P.question(3, 'how-reliable',
  'According to Tacitus and Pliny the Elder, what did Lars Porsenna do?', 'Според Тацит и Плиний Стари какво направил Ларс Порсена?',
  ['He actually captured Rome', 'He was killed by Horatius at the bridge', 'He made Tarquin king of Clusium', 'He founded Cumae'],
  ['Всъщност превзел Рим', 'Бил убит от Хораций при моста', 'Направил Тарквиний цар на Клузиум', 'Основал Куми'], 0,
  'That is why Tim Cornell suggests Porsenna may have ended the monarchy himself.', 'Затова Тим Корнел допуска, че самият Порсена може да е сложил край на монархията.',
  'the Roman historians Tacitus and Pliny the Elder recorded that Lars Porsenna actually captured Rome')
P.question(3, 'how-reliable',
  'Why did Arnaldo Momigliano doubt that Servius Tullius and Mastarna were one man?', 'Защо Арналдо Момилиано се съмнявал, че Сервий Тулий и Мастарна са един и същи човек?',
  ['The two are too different to be the same man', 'Mastarna lived after the Republic began', 'The Vulci tomb painting is a forgery', 'Servius Tullius was a Greek from Cumae'],
  ['Двамата са твърде различни, за да са един човек', 'Мастарна живял след началото на Републиката', 'Рисунката от гробницата във Вулчи е фалшификат', 'Сервий Тулий бил грък от Куми'], 0,
  'The emperor Claudius had identified them; Momigliano disagreed.', 'Император Клавдий ги отъждествил; Момилиано не бил съгласен.',
  'warned that the two are too different to be the same man')
P.question(3, 'how-kings-ruled',
  'What did Arnaldo Momigliano suggest many of Rome\'s kings really were?', 'Какво предполагал Арналдо Момилиано, че всъщност са били много от римските царе?',
  ['Leaders of armed bands who won over the aristocracy', 'Priests chosen by the augurs', 'Governors sent by the king of Clusium', 'Officials elected for one year'],
  ['Водачи на въоръжени дружини, спечелили аристокрацията', 'Жреци, избирани от авгурите', 'Управители, пратени от царя на Клузиум', 'Длъжностни лица, избирани за една година'], 0,
  'He won them over by persuasion or force, not by a tidy election.', 'Печелели я с убеждаване или със сила, а не с подреден избор.',
  'many kings were really leaders of armed bands who won over the aristocracy by persuasion or force')
P.question(3, 'village-to-city',
  'About how much land did Rome rule at the end of the 6th century BC, by modern estimates?', 'Около колко земя владеел Рим в края на VI в. пр.н.е. според съвременните оценки?',
  ['About 800 square kilometres', 'About 80 square kilometres', 'About 8,000 square kilometres', 'About 80,000 square kilometres'],
  ['Около 800 кв. км', 'Около 80 кв. км', 'Около 8000 кв. км', 'Около 80 000 кв. км'], 0,
  'That made it the largest city in its part of Italy and the leading Latin power.', 'Това го правело най-големия град в своята част от Италия и водеща сила сред латините.',
  'ruling perhaps 800 square kilometres of land by modern estimates')
P.question(3, 'how-kings-ruled',
  'Besides accepting a new king, what else did the Curiate Assembly witness?', 'Освен да приема новия цар, на какво още било свидетел Куриатното събрание?',
  ['Family acts such as adoptions and wills', 'Declarations of war on the Latins', 'The choice of the Vestal Virgins', 'The counting of the census'],
  ['Семейни актове като осиновявания и завещания', 'Обявяване на война на латините', 'Избора на весталките', 'Преброяването'], 0,
  'It gave the people\'s consent to the king and witnessed important family acts.', 'То давало съгласието на народа за царя и било свидетел на важни семейни актове.',
  'it also witnessed important family acts such as adoptions and wills')

# ---- True or False: new statements (deck index, en claim, bg claim, answer, en why, bg why, sec)
P.tf(0, 'Rhea Silvia, the twins\' mother, was a Vestal Virgin.', 'Рея Силвия, майката на близнаците, била весталка.', True,
  'Her uncle Amulius had forced her to become a priestess of Vesta, sworn never to marry.', 'Чичо ѝ Амулий я принудил да стане жрица на Веста, заклела се никога да не се омъжва.', 'romulus-and-remus')
P.tf(0, 'In the legend, Remus built Rome on the Palatine after killing Romulus.', 'Според легендата Рем построил Рим на Палатина, след като убил Ромул.', False,
  'The other way round: Remus was killed, and Romulus built his city on the Palatine.', 'Обратното: Рем бил убит, а Ромул построил града си на Палатина.', 'romulus-and-remus')
P.tf(0, 'The Senate took its name from senex, the Latin for "old man".', 'Сенатът получил името си от *senex* – „старец“ на латински.', True,
  'Romulus\'s 100 advisers, the "fathers", formed the first Senate.', 'Стоте съветници на Ромул, „бащите“, образували първия Сенат.', 'romulus-and-remus')
P.tf(0, 'Numa Pompilius gave Rome a calendar of ten months.', 'Нума Помпилий дал на Рим календар от десет месеца.', False,
  'Tradition credits Numa with a calendar of twelve months.', 'Преданието приписва на Нума календар от дванадесет месеца.', 'village-to-city')
P.tf(1, 'Twelve attendants, the lictors, walked ahead of the king carrying the fasces.', 'Дванадесет придружители, ликторите, вървели пред царя с фасциите.', True,
  'The fasces, rods around an axe, stood for his power to punish.', 'Фасциите – пръчки около брадва – символизирали властта му да наказва.', 'how-kings-ruled')
P.tf(1, 'In the Curiate Assembly, the majority of all citizens decided.', 'В Куриатното събрание решавало мнозинството от всички граждани.', False,
  'Each curia counted as one vote; a majority of the thirty curiae decided, like the US Electoral College.', 'Всяка курия имала един глас; решавало мнозинството от тридесетте курии – като Избирателната колегия в САЩ.', 'how-kings-ruled')
P.tf(1, 'Fabius Pictor, a Roman senator, wrote the first history of Rome in Greek.', 'Фабий Пиктор, римски сенатор, написал първата история на Рим на гръцки.', True,
  'He wrote around 200 BC, three centuries after the kings fell.', 'Писал около 200 г. пр.н.е., три века след падането на царете.', 'how-reliable')
P.tf(1, 'The inscription under the Lapis Niger dates from the time of Augustus.', 'Надписът под *Lapis Niger* е от времето на Август.', False,
  'It dates from the 6th century BC and includes the word for "king".', 'Той е от VI в. пр.н.е. и в него се среща думата за „цар“.', 'how-reliable')

# ---- True or False: other wordings of existing statements (deck, card index, en, bg, answer, en why, bg why)
P.tf_variant(0, 1, 'In legend, a she-wolf suckled the twins in a cave called the Lupercal.', 'Според легендата вълчица откърмила близнаците в пещера, наречена Луперкал.', True,
  'A shepherd named Faustulus then raised them.', 'После ги отгледал овчарят Фаустул.')
P.tf_variant(0, 4, 'Romulus chose 100 leading men as his advisers, the "fathers".', 'Ромул избрал 100 видни мъже за свои съветници – „бащите“.', True,
  'They formed the Senate, and their descendants became the patricians.', 'Те образували Сената, а потомците им станали патриции.')
P.tf_variant(0, 7, 'Ancus Marcius founded Ostia at the mouth of the Tiber.', 'Анк Марций основал Остия в устието на Тибър.', True,
  'Salt was gathered there and ships could land.', 'Там се добивала сол и можели да пристават кораби.')
P.tf_variant(1, 3, 'Servius Tullius sorted citizens into five classes by wealth.', 'Сервий Тулий разделил гражданите на пет класи според имота им.', True,
  'The classes decided a man\'s place in the army and the weight of his vote.', 'Класите определяли мястото на човека във войската и тежестта на гласа му.')
P.tf_variant(1, 6, 'Tarquin the Proud died in exile at Cumae, a Greek city near Naples.', 'Тарквиний Горди умрял в изгнание в Куми, гръцки град край Неапол.', True,
  'He died there in 495 BC, after failing to win back Rome.', 'Умрял там през 495 г. пр.н.е., след като не успял да си върне Рим.')
P.tf_variant(1, 7, 'Fabius Pictor wrote the first history of Rome, around 200 BC.', 'Фабий Пиктор написал първата история на Рим около 200 г. пр.н.е.', True,
  'Livy wrote much later, under Augustus.', 'Ливий писал много по-късно, при Август.')

# ---- Match Pairs: a new set
P.match_set('People of the Kingdom', 'Хора от царската епоха', 'Match each person to what Romans remembered.', 'Свържете всеки човек с това, с което го помнели римляните.', [
  ('Numa Pompilius', 'Нума Помпилий', 'The peaceful king who gave Rome its religion', 'Мирният цар, който дал на Рим неговата религия', 'village-to-city'),
  ('Ancus Marcius', 'Анк Марций', 'The king who reached the sea', 'Царят, който стигнал до морето', 'village-to-city'),
  ('Servius Tullius', 'Сервий Тулий', 'The king who counted the citizens', 'Царят, който преброил гражданите', 'village-to-city'),
  ('Faustulus', 'Фаустул', 'The shepherd who raised the twins', 'Овчарят, който отгледал близнаците', 'romulus-and-remus'),
  ('Lars Porsenna', 'Ларс Порсена', 'The Etruscan king of Clusium who marched on Rome', 'Етруският цар на Клузиум, който тръгнал срещу Рим', 'birth-of-the-republic'),
  ('Varro', 'Варон', 'The scholar who fixed the founding date', 'Ученият, който определил датата на основаването', 'romulus-and-remus'),
])

# ---- Who Am I?: more people (set index, en, bg)
P.who(0, 'Numa Pompilius', 'Нума Помпилий', ['Numa Pompilius', 'Romulus', 'Ancus Marcius', 'Tullus Hostilius'], ['Нума Помпилий', 'Ромул', 'Анк Марций', 'Тул Хостилий'],
  ['My successor was a warlike king who destroyed Alba Longa.', 'I gave Rome a calendar of twelve months.', 'I created the office of chief priest, a title the popes still use.', 'I was Rome\'s second king, remembered as wise and peaceful.'],
  ['Наследникът ми бил войнствен цар, който разрушил Алба Лонга.', 'Дадох на Рим календар от дванадесет месеца.', 'Създадох службата на върховния жрец – титла, която папите използват и днес.', 'Бях вторият цар на Рим, запомнен като мъдър и миролюбив.'], 'village-to-city')
P.who(1, 'Servius Tullius', 'Сервий Тулий', ['Servius Tullius', 'Tarquinius Priscus', 'Tarquin the Proud', 'Ancus Marcius'], ['Сервий Тулий', 'Тарквиний Приск', 'Тарквиний Горди', 'Анк Марций'],
  ['The emperor Claudius believed I was the Etruscan adventurer Mastarna.', 'I sorted citizens into five classes by wealth.', 'My successor seized the throne by murdering me.', 'I held Rome\'s first census.'],
  ['Император Клавдий вярвал, че съм етруският авантюрист Мастарна.', 'Разделих гражданите на пет класи според имота им.', 'Наследникът ми заграбил трона, като ме убил.', 'Проведох първото римско преброяване.'], 'village-to-city')
P.who(1, 'Horatius', 'Хораций', ['Horatius', 'Lucius Junius Brutus', 'Publius Valerius Poplicola', 'Collatinus'], ['Хораций', 'Луций Юний Брут', 'Публий Валерий Попликола', 'Колатин'],
  ['Lars Porsenna\'s army was marching on Rome when I became famous.', 'I fought by the Tiber.', 'The bridge was torn down behind me.', 'Legend says I held the wooden bridge, the Pons Sublicius, alone.'],
  ['Армията на Ларс Порсена настъпвала към Рим, когато станах прочут.', 'Сражавах се край Тибър.', 'Мостът бил съборен зад гърба ми.', 'Легендата разказва, че сам удържах дървения мост *Pons Sublicius*.'], 'birth-of-the-republic')

# ---- Map Drop: more places
P.place('Vulci', 'Вулчи', 'Vulci', 42.4197, 11.6306, 'An Etruscan city north of Rome; a tomb there shows Mastarna, whom Claudius took for Servius Tullius.',
  'Етруски град северно от Рим; гробница там изобразява Мастарна, когото Клавдий смятал за Сервий Тулий.', 'how-reliable')
P.place('Naples', 'Неапол', 'Naples', 40.8518, 14.2681, 'One of the wealthy cities the Greeks founded on the coasts of southern Italy.',
  'Един от богатите градове, основани от гърците по бреговете на Южна Италия.', 'why-rome-matters')

P.save()
