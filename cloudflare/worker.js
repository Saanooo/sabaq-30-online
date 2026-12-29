// MindRace – سباق العقول – أونلاين | Cloudflare Worker + D1
import Q from './questions.js';
const COUNTRIES={SY:{name:'سوريا',cur:'ل.س',factor:0.18,rate:2500},EG:{name:'مصر',cur:'ج.م',factor:0.35,rate:54},JO:{name:'الأردن',cur:'د.أ',factor:0.6,rate:0.77},LB:{name:'لبنان',cur:'ل.ل',factor:0.25,rate:95000},IQ:{name:'العراق',cur:'د.ع',factor:0.4,rate:1450},MA:{name:'المغرب',cur:'د.م.',factor:0.45,rate:10.8},DZ:{name:'الجزائر',cur:'د.ج',factor:0.4,rate:145},TN:{name:'تونس',cur:'د.ت',factor:0.45,rate:3.4},SA:{name:'السعودية',cur:'ر.س',factor:1,rate:4.1},AE:{name:'الإمارات',cur:'د.إ',factor:1,rate:4},QA:{name:'قطر',cur:'ر.ق',factor:1,rate:4},KW:{name:'الكويت',cur:'د.ك',factor:1,rate:0.34},DE:{name:'ألمانيا',cur:'€',factor:1,rate:1},EU:{name:'أوروبا',cur:'€',factor:1,rate:1},US:{name:'أمريكا',cur:'$',factor:1.1,rate:1.08},TR:{name:'تركيا',cur:'₺',factor:0.5,rate:38}};
const ITEMS=[
{id:'phoenix',type:'avatar',name:'العنقاء النارية',icon:'phoenix',rarity:'أسطوري',eur:4.99,excl:'stars'},
{id:'dragon',type:'avatar',name:'التنين الذهبي',icon:'dragon',rarity:'أسطوري',eur:4.99,excl:'eur'},
{id:'lion',type:'avatar',name:'الأسد الملك',icon:'lion',rarity:'ملحمي',eur:2.99,excl:'stars'},
{id:'wolf',type:'avatar',name:'ذئب الليل',icon:'wolf',rarity:'ملحمي',eur:2.99,excl:'eur'},
{id:'falcon',type:'avatar',name:'الصقر الحر',icon:'falcon',rarity:'ملحمي',eur:2.49,excl:'stars'},
{id:'knight',type:'avatar',name:'الفارس',icon:'knight',rarity:'ملحمي',eur:2.49,excl:'eur'},
{id:'astronaut',type:'avatar',name:'رائد الفضاء',icon:'astronaut',rarity:'ملحمي',eur:2.99,excl:'stars'},
{id:'emperor',type:'avatar',name:'الإمبراطور',icon:'emperor',rarity:'ملحمي',eur:3.99,excl:'eur'},
{id:'griffin',type:'avatar',name:'الغريفن الأسطوري',icon:'griffin',rarity:'أسطوري',eur:5.99,excl:'eur'},
{id:'unicorn',type:'avatar',name:'اليونيكورن',icon:'unicorn',rarity:'أسطوري',eur:5.99,excl:'stars'},
{id:'kraken',type:'avatar',name:'الكراكن',icon:'kraken',rarity:'أسطوري',eur:6.99,excl:'eur'},
{id:'kitsune',type:'avatar',name:'ثعلب التسعة ذيول',icon:'kitsune',rarity:'أسطوري',eur:6.99,excl:'stars'},
{id:'moonwolf',type:'avatar',name:'ذئب القمر',icon:'moonwolf',rarity:'ملحمي',eur:3.79,excl:'eur'},
{id:'icedragon',type:'avatar',name:'التنين الجليدي',icon:'icedragon',rarity:'ملحمي',eur:3.99,excl:'stars'},
{id:'pegasus',type:'avatar',name:'الحصان المجنّح',icon:'pegasus',rarity:'أسطوري',eur:6.49,excl:'eur'},
{id:'medusa',type:'avatar',name:'ميدوسا',icon:'medusa',rarity:'أسطوري',eur:6.99,excl:'stars'},
{id:'hydra',type:'avatar',name:'الهيدرا',icon:'hydra',rarity:'أسطوري',eur:6.99,excl:'eur'},
{id:'cerberus',type:'avatar',name:'السيربيروس',icon:'cerberus',rarity:'أسطوري',eur:6.99,excl:'stars'},
{id:'turtle',type:'avatar',name:'السلحفاة البحرية',icon:'turtle',rarity:'ملحمي',eur:2.99,excl:'eur'},
{id:'frame-gold',type:'frame',name:'إطار ذهبي متوهج',icon:'gold',rarity:'ملحمي',eur:1.99,excl:'eur'},
{id:'frame-fire',type:'frame',name:'إطار اللهب',icon:'fire',rarity:'أسطوري',eur:3.99,excl:'eur'},
{id:'frame-ice',type:'frame',name:'إطار الجليد',icon:'ice',rarity:'عادي',eur:0.39,excl:'stars'},
{id:'title-king',type:'title',name:'ملك المعلومات',icon:'crown',rarity:'أسطوري',eur:1.95,excl:'eur'},
{id:'title-fast',type:'title',name:'سريع البديهة',icon:'bolt',rarity:'عادي',eur:1.00,excl:'stars'},
{id:'title-legend',type:'title',name:'أسطورة الثلاثين',icon:'trophy',rarity:'أسطوري',eur:1.99,excl:'eur'},
{id:'frame-emerald',type:'frame',name:'إطار الزمرد',icon:'leaf',rarity:'ملحمي',eur:1.49,excl:'stars'},
{id:'frame-violet',type:'frame',name:'إطار البنفسج الملكي',icon:'gem',rarity:'ملحمي',eur:2.49,excl:'stars'},
{id:'frame-rose',type:'frame',name:'إطار الورد',icon:'rose',rarity:'عادي',eur:0.54,excl:'eur'},
{id:'frame-ocean',type:'frame',name:'إطار موج البحر',icon:'wave2',rarity:'ملحمي',eur:2.29,excl:'eur'},
{id:'frame-rainbow',type:'frame',name:'إطار قوس قزح',icon:'rainbow',rarity:'أسطوري',eur:4.49,excl:'stars'},
{id:'title-encyclopedia',type:'title',name:'عقل الموسوعة',icon:'book',rarity:'ملحمي',eur:1.99,excl:'stars'},
{id:'title-hunter',type:'title',name:'صيّاد الأسئلة',icon:'target',rarity:'عادي',eur:1.29,excl:'eur'},
{id:'title-nightstar',type:'title',name:'نجم السهرة',icon:'moon',rarity:'ملحمي',eur:1.79,excl:'stars'},
{id:'title-auction',type:'title',name:'بطل التحدي',icon:'target',rarity:'ملحمي',eur:1.89,excl:'eur'},
{id:'title-bell',type:'title',name:'ملك الجرس',icon:'bell',rarity:'أسطوري',eur:1.92,excl:'eur'},
{id:'title-comet',type:'title',name:'المذنّب الذهبي',icon:'comet',rarity:'أسطوري',eur:1.98,excl:'stars'},
{id:'title-sage',type:'title',name:'حكيم الثلاثين',icon:'owl',rarity:'أسطوري',eur:2.00,excl:'stars'},
{id:'tiger',type:'avatar',name:'النمر',icon:'tiger',rarity:'ملحمي',eur:3.49,excl:'stars'},
{id:'leopard',type:'avatar',name:'الفهد المرقط',icon:'leopard',rarity:'ملحمي',eur:3.39,excl:'stars'},
{id:'cheetah',type:'avatar',name:'الفهد الصياد',icon:'cheetah',rarity:'ملحمي',eur:3.29,excl:'stars'},
{id:'peacock',type:'avatar',name:'الطاووس',icon:'peacock',rarity:'ملحمي',eur:3.19,excl:'stars'},
{id:'elephant',type:'avatar',name:'الفيل العملاق',icon:'elephant',rarity:'ملحمي',eur:3.09,excl:'stars'},
{id:'shark',type:'avatar',name:'القرش',icon:'shark',rarity:'ملحمي',eur:2.99,excl:'stars'},
{id:'owl',type:'avatar',name:'البومة الحكيمة',icon:'owl',rarity:'ملحمي',eur:2.89,excl:'eur'},
{id:'fox',type:'avatar',name:'الثعلب',icon:'fox',rarity:'ملحمي',eur:2.79,excl:'eur'},
{id:'gorilla',type:'avatar',name:'الغوريلا',icon:'gorilla',rarity:'ملحمي',eur:2.69,excl:'eur'},
{id:'kangaroo',type:'avatar',name:'الكنغر',icon:'kangaroo',rarity:'ملحمي',eur:2.59,excl:'eur'},
{id:'dolphin',type:'avatar',name:'الدولفين',icon:'dolphin',rarity:'ملحمي',eur:2.49,excl:'eur'},
{id:'panda',type:'avatar',name:'الباندا',icon:'panda',rarity:'عادي',eur:0.29,excl:'stars'},
{id:'cat',type:'avatar',name:'القط الشقي',icon:'cat',rarity:'عادي',eur:0.35,excl:'stars'},
{id:'dog',type:'avatar',name:'الكلب الوفي',icon:'dog',rarity:'عادي',eur:0.40,excl:'stars'},
{id:'giraffe',type:'avatar',name:'الزرافة',icon:'giraffe',rarity:'عادي',eur:0.46,excl:'stars'},
{id:'penguin',type:'avatar',name:'البطريق',icon:'penguin',rarity:'عادي',eur:0.51,excl:'stars'},
{id:'koala',type:'avatar',name:'الكوالا',icon:'koala',rarity:'عادي',eur:0.57,excl:'stars'},
{id:'rabbit',type:'avatar',name:'الأرنب',icon:'rabbit',rarity:'عادي',eur:0.62,excl:'stars'},
{id:'bear',type:'avatar',name:'الدب القطبي',icon:'bear',rarity:'عادي',eur:0.68,excl:'stars'},
{id:'octopus',type:'avatar',name:'الأخطبوط',icon:'octopus',rarity:'عادي',eur:0.73,excl:'stars'},
{id:'deer',type:'avatar',name:'الغزال',icon:'deer',rarity:'عادي',eur:0.79,excl:'stars'},
{id:'zebra',type:'avatar',name:'الحمار الوحشي',icon:'zebra',rarity:'عادي',eur:0.29,excl:'stars'},
{id:'hippo',type:'avatar',name:'فرس النهر',icon:'hippo',rarity:'عادي',eur:0.35,excl:'stars'},
{id:'crocodile',type:'avatar',name:'التمساح',icon:'crocodile',rarity:'عادي',eur:0.40,excl:'stars'},
{id:'frog',type:'avatar',name:'الضفدع',icon:'frog',rarity:'عادي',eur:0.46,excl:'stars'},
{id:'butterfly',type:'avatar',name:'الفراشة',icon:'butterfly',rarity:'عادي',eur:0.51,excl:'eur'},
{id:'bee',type:'avatar',name:'النحلة',icon:'bee',rarity:'عادي',eur:0.57,excl:'eur'},
{id:'ladybug',type:'avatar',name:'الدعسوقة',icon:'ladybug',rarity:'عادي',eur:0.62,excl:'eur'},
{id:'snail',type:'avatar',name:'الحلزون',icon:'snail',rarity:'عادي',eur:0.68,excl:'eur'},
{id:'crab',type:'avatar',name:'السلطعون',icon:'crab',rarity:'عادي',eur:0.73,excl:'eur'},
{id:'jellyfish',type:'avatar',name:'قنديل البحر',icon:'jellyfish',rarity:'عادي',eur:0.79,excl:'eur'},
{id:'whale',type:'avatar',name:'الحوت',icon:'whale',rarity:'عادي',eur:0.29,excl:'eur'},
{id:'bat',type:'avatar',name:'الخفاش',icon:'bat',rarity:'عادي',eur:0.35,excl:'eur'},
{id:'hedgehog',type:'avatar',name:'القنفذ',icon:'hedgehog',rarity:'عادي',eur:0.40,excl:'eur'},
{id:'squirrel',type:'avatar',name:'السنجاب',icon:'squirrel',rarity:'عادي',eur:0.46,excl:'eur'},
{id:'raccoon',type:'avatar',name:'الراكون',icon:'raccoon',rarity:'عادي',eur:0.51,excl:'eur'},
{id:'monkey',type:'avatar',name:'القرد',icon:'monkey',rarity:'عادي',eur:0.57,excl:'eur'},
{id:'flamingo',type:'avatar',name:'الفلامينغو',icon:'flamingo',rarity:'عادي',eur:0.62,excl:'eur'},
{id:'swan',type:'avatar',name:'البجعة',icon:'swan',rarity:'عادي',eur:0.68,excl:'eur'},
{id:'duck',type:'avatar',name:'البطة',icon:'duck',rarity:'عادي',eur:0.73,excl:'eur'},
{id:'robot',type:'avatar',name:'الروبوت',icon:'robot',rarity:'عادي',eur:0.57,excl:'stars'},
{id:'frame-galaxy',type:'frame',name:'إطار المجرة والنجوم',icon:'sparkles',rarity:'أسطوري',eur:4.99,excl:'eur'},
{id:'frame-crystal',type:'frame',name:'إطار الكريستال البنفسجي',icon:'gem',rarity:'أسطوري',eur:4.49,excl:'stars'},
{id:'frame-royalgold',type:'frame',name:'إطار التاج الملكي الذهبي',icon:'crown',rarity:'أسطوري',eur:4.99,excl:'eur'},
{id:'frame-thunder',type:'frame',name:'إطار البرق العاصف',icon:'bolt',rarity:'أسطوري',eur:3.99,excl:'stars'},
{id:'frame-aurora',type:'frame',name:'إطار الشفق القطبي',icon:'moon',rarity:'أسطوري',eur:4.49,excl:'eur'},
{id:'frame-dragon',type:'frame',name:'إطار التنين الزمردي',icon:'flame',rarity:'أسطوري',eur:4.99,excl:'stars'},
{id:'frame-phoenix',type:'frame',name:'إطار جناح العنقاء',icon:'wing',rarity:'أسطوري',eur:4.49,excl:'eur'},
{id:'frame-eclipse',type:'frame',name:'إطار كسوف الشمس',icon:'moon',rarity:'أسطوري',eur:3.99,excl:'stars'},
{id:'frame-sakura',type:'frame',name:'إطار أزهار الكرز',icon:'rose',rarity:'ملحمي',eur:2.49,excl:'eur'},
{id:'frame-desert',type:'frame',name:'إطار رمال الصحراء والشمس',icon:'sparkles',rarity:'ملحمي',eur:2.29,excl:'stars'},
{id:'frame-forest',type:'frame',name:'إطار الغابة الخضراء',icon:'leaf',rarity:'ملحمي',eur:2.49,excl:'eur'},
{id:'frame-pearl',type:'frame',name:'إطار اللؤلؤ والأصداف',icon:'wave2',rarity:'ملحمي',eur:2.99,excl:'stars'},
{id:'frame-neon',type:'frame',name:'إطار النيون الليلي',icon:'bolt',rarity:'ملحمي',eur:2.49,excl:'eur'},
{id:'frame-autumn',type:'frame',name:'إطار الخريف الذهبي',icon:'leaf',rarity:'ملحمي',eur:2.29,excl:'stars'},
{id:'frame-coral',type:'frame',name:'إطار الشعاب المرجانية',icon:'wave2',rarity:'ملحمي',eur:2.49,excl:'eur'},
{id:'frame-lavender',type:'frame',name:'إطار اللافندر',icon:'rose',rarity:'ملحمي',eur:1.99,excl:'stars'},
{id:'frame-peacock',type:'frame',name:'إطار ريش الطاووس',icon:'wing',rarity:'ملحمي',eur:2.99,excl:'eur'},
{id:'frame-butterfly',type:'frame',name:'إطار الفراشات',icon:'sparkles',rarity:'ملحمي',eur:2.49,excl:'stars'},
{id:'frame-honey',type:'frame',name:'إطار العسل والنحل',icon:'sparkles',rarity:'ملحمي',eur:2.29,excl:'eur'},
{id:'frame-music',type:'frame',name:'إطار أنغام الموسيقى',icon:'music',rarity:'ملحمي',eur:2.49,excl:'stars'},
{id:'frame-pirate',type:'frame',name:'إطار كنز القرصان',icon:'medal',rarity:'ملحمي',eur:2.99,excl:'eur'},
{id:'frame-fox',type:'frame',name:'إطار الثعلب البرتقالي',icon:'paw',rarity:'ملحمي',eur:2.49,excl:'stars'},
{id:'frame-owl',type:'frame',name:'إطار بومة الليل',icon:'owl',rarity:'ملحمي',eur:2.29,excl:'eur'},
{id:'frame-comet',type:'frame',name:'إطار المذنّب الفضي',icon:'comet',rarity:'ملحمي',eur:2.99,excl:'stars'},
{id:'frame-spring',type:'frame',name:'إطار ربيع الزهور',icon:'rose',rarity:'عادي',eur:0.39,excl:'eur'},
{id:'frame-mint',type:'frame',name:'إطار النعناع المنعش',icon:'leaf',rarity:'عادي',eur:0.39,excl:'stars'},
{id:'frame-lemon',type:'frame',name:'إطار الليمون الحامض',icon:'sparkles',rarity:'عادي',eur:0.54,excl:'eur'},
{id:'frame-strawberry',type:'frame',name:'إطار الفراولة',icon:'rose',rarity:'عادي',eur:0.54,excl:'stars'},
{id:'frame-grape',type:'frame',name:'إطار عنقود العنب',icon:'sparkles',rarity:'عادي',eur:0.64,excl:'eur'},
{id:'frame-watermelon',type:'frame',name:'إطار البطيخ الصيفي',icon:'leaf',rarity:'عادي',eur:0.54,excl:'stars'},
{id:'frame-pineapple',type:'frame',name:'إطار الأناناس الاستوائي',icon:'sparkles',rarity:'عادي',eur:0.64,excl:'eur'},
{id:'frame-cherry',type:'frame',name:'إطار الكرز الأحمر',icon:'rose',rarity:'عادي',eur:0.54,excl:'stars'},
{id:'frame-sunflower',type:'frame',name:'إطار دوّار الشمس',icon:'sparkles',rarity:'عادي',eur:0.64,excl:'eur'},
{id:'frame-tulip',type:'frame',name:'إطار التوليب الوردي',icon:'rose',rarity:'عادي',eur:0.54,excl:'stars'},
{id:'frame-daisy',type:'frame',name:'إطار الأقحوان الأبيض',icon:'rose',rarity:'عادي',eur:0.39,excl:'eur'},
{id:'frame-cactus',type:'frame',name:'إطار الصبّار الصحراوي',icon:'leaf',rarity:'عادي',eur:0.54,excl:'stars'},
{id:'frame-bamboo',type:'frame',name:'إطار الخيزران',icon:'leaf',rarity:'عادي',eur:0.39,excl:'eur'},
{id:'frame-mushroom',type:'frame',name:'إطار فطر الغابة',icon:'leaf',rarity:'عادي',eur:0.54,excl:'stars'},
{id:'frame-cat',type:'frame',name:'إطار القط اللطيف',icon:'paw',rarity:'عادي',eur:0.64,excl:'eur'},
{id:'frame-panda',type:'frame',name:'إطار الباندا',icon:'paw',rarity:'عادي',eur:0.64,excl:'stars'},
{id:'frame-rabbit',type:'frame',name:'إطار الأرنب الوردي',icon:'paw',rarity:'عادي',eur:0.54,excl:'eur'},
{id:'frame-frog',type:'frame',name:'إطار الضفدع الأخضر',icon:'paw',rarity:'عادي',eur:0.54,excl:'stars'},
{id:'frame-ladybug',type:'frame',name:'إطار الدعسوقة',icon:'paw',rarity:'عادي',eur:0.54,excl:'eur'},
{id:'frame-ruby',type:'frame',name:'إطار الياقوت الأحمر',icon:'gem',rarity:'عادي',eur:0.89,excl:'stars'},
{id:'frame-sapphire',type:'frame',name:'إطار الصفير الأزرق',icon:'gem',rarity:'عادي',eur:0.89,excl:'eur'},
{id:'frame-opal',type:'frame',name:'إطار الأوبال المتلألئ',icon:'gem',rarity:'عادي',eur:0.89,excl:'stars'},
{id:'frame-turquoise',type:'frame',name:'إطار الفيروز',icon:'gem',rarity:'عادي',eur:0.64,excl:'eur'},
{id:'frame-moon',type:'frame',name:'إطار هلال الليل',icon:'moon',rarity:'عادي',eur:0.54,excl:'stars'},
{id:'frame-planet',type:'frame',name:'إطار كوكب صغير',icon:'globe',rarity:'عادي',eur:0.64,excl:'eur'},
{id:'frame-anchor',type:'frame',name:'إطار مرساة البحر',icon:'wave2',rarity:'عادي',eur:0.54,excl:'stars'},
{id:'frame-guitar',type:'frame',name:'إطار الغيتار الخشبي',icon:'music',rarity:'عادي',eur:0.64,excl:'eur'},
{id:'frame-rain',type:'frame',name:'إطار مطر الغيوم',icon:'wave2',rarity:'عادي',eur:0.39,excl:'stars'},
{id:'title-phoenixmind',type:'title',name:'عقل العنقاء',icon:'phoenix',rarity:'أسطوري',eur:2.00,excl:'stars'},
{id:'title-sphinxsecret',type:'title',name:'سرّ أبو الهول',icon:'sphinx',rarity:'أسطوري',eur:1.98,excl:'eur'},
{id:'title-galaxymind',type:'title',name:'مجرّة العقول',icon:'galaxy',rarity:'أسطوري',eur:1.96,excl:'stars'},
{id:'title-geniusthrone',type:'title',name:'عرش العبقرية',icon:'throne',rarity:'أسطوري',eur:1.94,excl:'eur'},
{id:'title-infinitemind',type:'title',name:'العقل اللانهائي',icon:'infinity',rarity:'أسطوري',eur:1.92,excl:'stars'},
{id:'title-knowledgeknight',type:'title',name:'فارس المعرفة',icon:'knighthelm',rarity:'ملحمي',eur:1.89,excl:'eur'},
{id:'title-answersniper',type:'title',name:'قنّاص الإجابات',icon:'crosshair',rarity:'ملحمي',eur:1.87,excl:'stars'},
{id:'title-wisdomcompass',type:'title',name:'بوصلة الحكمة',icon:'compass',rarity:'ملحمي',eur:1.85,excl:'eur'},
{id:'title-ideaalchemist',type:'title',name:'خيميائي الأفكار',icon:'potion',rarity:'ملحمي',eur:1.83,excl:'stars'},
{id:'title-galaxyvoyager',type:'title',name:'رائد المجرات',icon:'rocket',rarity:'ملحمي',eur:1.81,excl:'eur'},
{id:'title-mapmaster',type:'title',name:'سيّد الخرائط',icon:'mappin',rarity:'ملحمي',eur:1.79,excl:'stars'},
{id:'title-treasureguard',type:'title',name:'حارس الكنز',icon:'chest',rarity:'ملحمي',eur:1.77,excl:'eur'},
{id:'title-speedeagle',type:'title',name:'نسر السرعة',icon:'eagle',rarity:'ملحمي',eur:1.75,excl:'stars'},
{id:'title-questionwolf',type:'title',name:'ذئب الأسئلة',icon:'wolfhead',rarity:'ملحمي',eur:1.73,excl:'eur'},
{id:'title-memorydragon',type:'title',name:'تنين الذاكرة',icon:'dragonhead',rarity:'ملحمي',eur:1.71,excl:'stars'},
{id:'title-chessqueen',type:'title',name:'ملكة الشطرنج',icon:'chessqueen',rarity:'ملحمي',eur:1.69,excl:'eur'},
{id:'title-mindengineer',type:'title',name:'مهندس العقول',icon:'brain',rarity:'ملحمي',eur:1.67,excl:'stars'},
{id:'title-infomaestro',type:'title',name:'مايسترو المعلومات',icon:'maestro',rarity:'ملحمي',eur:1.65,excl:'eur'},
{id:'title-flagfalcon',type:'title',name:'صقر الأعلام',icon:'falcon',rarity:'ملحمي',eur:1.63,excl:'stars'},
{id:'title-arenalion',type:'title',name:'أسد الساحة',icon:'lionhead',rarity:'ملحمي',eur:1.61,excl:'eur'},
{id:'title-knowledgewhale',type:'title',name:'حوت المعرفة',icon:'whale',rarity:'ملحمي',eur:1.59,excl:'stars'},
{id:'title-mindlighthouse',type:'title',name:'منارة العقل',icon:'lighthouse',rarity:'ملحمي',eur:1.57,excl:'eur'},
{id:'title-morningsun',type:'title',name:'نجم الصباح',icon:'sunrise',rarity:'عادي',eur:1.00,excl:'stars'},
{id:'title-wisdomcrescent',type:'title',name:'هلال الحكمة',icon:'crescentstar',rarity:'عادي',eur:1.13,excl:'eur'},
{id:'title-smarttulip',type:'title',name:'وردة الذكاء',icon:'tulip',rarity:'عادي',eur:1.26,excl:'stars'},
{id:'title-ideabutterfly',type:'title',name:'فراشة الأفكار',icon:'butterfly',rarity:'عادي',eur:1.39,excl:'eur'},
{id:'title-knowledgebee',type:'title',name:'نحلة المعرفة',icon:'bee',rarity:'عادي',eur:1.02,excl:'stars'},
{id:'title-patienceturtle',type:'title',name:'سلحفاة الصبر',icon:'turtleicon',rarity:'عادي',eur:1.15,excl:'eur'},
{id:'title-speedrabbit',type:'title',name:'أرنب السرعة',icon:'rabbit',rarity:'عادي',eur:1.28,excl:'stars'},
{id:'title-calmpanda',type:'title',name:'باندا الهدوء',icon:'panda',rarity:'عادي',eur:1.41,excl:'eur'},
{id:'title-curiouscat',type:'title',name:'قطّ الفضول',icon:'cat',rarity:'عادي',eur:1.04,excl:'stars'},
{id:'title-gracegazelle',type:'title',name:'غزال الرشاقة',icon:'deer',rarity:'عادي',eur:1.17,excl:'eur'},
{id:'title-racehorse',type:'title',name:'حصان السباق',icon:'horse',rarity:'عادي',eur:1.30,excl:'stars'},
{id:'title-questionship',type:'title',name:'سفينة الأسئلة',icon:'ship',rarity:'عادي',eur:1.43,excl:'eur'},
{id:'title-ideatrain',type:'title',name:'قطار الأفكار',icon:'train',rarity:'عادي',eur:1.06,excl:'stars'},
{id:'title-paperkite',type:'title',name:'طائرة الورق',icon:'kite',rarity:'عادي',eur:1.19,excl:'eur'},
{id:'title-luckumbrella',type:'title',name:'مظلة الحظ',icon:'umbrella',rarity:'عادي',eur:1.32,excl:'stars'},
{id:'title-puzzlepiece',type:'title',name:'قطعة الأحجية',icon:'puzzle',rarity:'عادي',eur:1.45,excl:'eur'},
{id:'title-smartdetective',type:'title',name:'المحقق الذكي',icon:'magnifier',rarity:'عادي',eur:1.08,excl:'stars'},
{id:'title-speedalarm',type:'title',name:'منبّه السرعة',icon:'alarm',rarity:'عادي',eur:1.21,excl:'eur'},
{id:'title-startwhistle',type:'title',name:'صافرة الانطلاق',icon:'whistle',rarity:'عادي',eur:1.34,excl:'stars'},
{id:'title-honorribbon',type:'title',name:'وسام الشرف',icon:'rosette',rarity:'عادي',eur:1.47,excl:'eur'},
{id:'title-knowledgecandle',type:'title',name:'شمعة المعرفة',icon:'candle',rarity:'عادي',eur:1.10,excl:'stars'},
{id:'title-magiclamp',type:'title',name:'مصباح الأمنيات',icon:'genielamp',rarity:'عادي',eur:1.23,excl:'eur'},
{id:'title-gradcap',type:'title',name:'قبعة التخرج',icon:'gradcap',rarity:'عادي',eur:1.36,excl:'stars'},
{id:'title-sageglasses',type:'title',name:'نظارة الحكيم',icon:'glasses',rarity:'عادي',eur:1.49,excl:'eur'},
{id:'title-writerfeather',type:'title',name:'ريشة الكاتب',icon:'feather',rarity:'عادي',eur:1.12,excl:'stars'},
{id:'title-wisdompen',type:'title',name:'قلم الحكمة',icon:'pennib',rarity:'عادي',eur:1.25,excl:'eur'},
{id:'title-notesbook',type:'title',name:'دفتر الملاحظات',icon:'notebook',rarity:'عادي',eur:1.38,excl:'stars'},
{id:'title-treasuremap',type:'title',name:'خريطة الكنز',icon:'treasuremap',rarity:'عادي',eur:1.01,excl:'eur'},
{id:'help-fifty',type:'boost',name:'حذف إجابتين 50/50',icon:'target',rarity:'مساعدة • تُستهلك',eur:0,starPrice:60,excl:'stars',desc:'احذف إجابتين غلط من السؤال'},
{id:'help-time',type:'boost',name:'وقت إضافي +5 ثوانٍ',icon:'hourglass',rarity:'مساعدة • تُستهلك',eur:0,starPrice:50,excl:'stars',desc:'5 ثوانٍ زيادة على سؤالك بالفردي'},
{id:'help-skip',type:'boost',name:'تخطي سؤال',icon:'bolt',rarity:'مساعدة • تُستهلك',eur:0,starPrice:80,excl:'stars',desc:'تخطَّ سؤالًا صعبًا بلا خسارة'},
{id:'help-second',type:'boost',name:'فرصة ثانية',icon:'refresh',rarity:'مساعدة • تُستهلك',eur:0,starPrice:120,excl:'stars',desc:'إذا غلطت، جاوب مرة تانية'},
{id:'boost-x2',type:'boost',name:'مضاعفة المباراة x2',icon:'sparkles',rarity:'مميز • تُستهلك',eur:0,starPrice:300,excl:'stars',desc:'نقاط ونجوم مباراتك الجاية ×2'},
{id:'wheel-extra',type:'boost',name:'لفة عجلة إضافية',icon:'dice',rarity:'مميز • تُستهلك',eur:0,starPrice:150,excl:'stars',desc:'لفة زيادة على عجلة الحظ اليوم'},
{id:'daily-retry',type:'boost',name:'إعادة التحدي اليومي',icon:'refresh',rarity:'مميز • تُستهلك',eur:0,starPrice:200,excl:'stars',desc:'أعد تحدي اليوم وحسّن نتيجتك'},
{id:'color-cyan',type:'namecolor',name:'لون اسم سماوي',icon:'sparkles',rarity:'مميز • دائم',eur:0,starPrice:250,excl:'stars',color:'#22d3ee',desc:'اسمك يلمع بالسماوي'},
{id:'color-pink',type:'namecolor',name:'لون اسم وردي',icon:'rose',rarity:'مميز • دائم',eur:0,starPrice:250,excl:'stars',color:'#f472b6',desc:'اسمك يلمع بالوردي'},
{id:'color-gold',type:'namecolor',name:'لون اسم ذهبي',icon:'crown',rarity:'أسطوري • دائم',eur:0,starPrice:400,excl:'stars',color:'#fbbf24',desc:'اسم ذهبي يليق بالملوك'},
{id:'sticker-pack',type:'sticker',name:'ملصقات دردشة مميزة',icon:'chat',rarity:'مميز • دائم',eur:0,starPrice:350,excl:'stars',desc:'ملصقات سريعة جديدة بالدردشة'},
{id:'bg-sunset',type:'profilebg',name:'خلفية بروفايل الغروب',icon:'sun',rarity:'مميز • دائم',eur:0,starPrice:350,excl:'stars',desc:'غروب دافئ خلف بروفايلك'},
{id:'bg-galaxy',type:'profilebg',name:'خلفية بروفايل المجرة',icon:'moon',rarity:'أسطوري • دائم',eur:0,starPrice:500,excl:'stars',desc:'مجرة نجوم خلف بروفايلك'},
{id:'pack-990',type:'pack',name:'حزمة 990 نجمة',icon:'bolt',rarity:'حزمة البداية',eur:0.99,stars:990,excl:'eur'},
{id:'pack-5500',type:'pack',name:'حزمة 5490 نجمة',icon:'star',rarity:'بونص +10%',eur:4.99,stars:5490,excl:'eur'},
{id:'pack-11500',type:'pack',name:'حزمة 11490 نجمة',icon:'sparkles',rarity:'بونص +15%',eur:9.99,stars:11490,excl:'eur'},
{id:'pack-24000',type:'pack',name:'حزمة 23990 نجمة',icon:'sparkles',rarity:'بونص +20%',eur:19.99,stars:23990,excl:'eur'},
{id:'pack-65000',type:'pack',name:'حزمة 64990 نجمة',icon:'star',rarity:'بونص +30%',eur:49.99,stars:64990,excl:'eur'},
{id:'champowl',type:'avatar',name:'بومة البطولة',icon:'champowl',rarity:'حصري',eur:0,excl:'award'},
{id:'cyberfox',type:'avatar',name:'الثعلب السيبراني',icon:'cyberfox',rarity:'حصري',eur:0,excl:'award'},
{id:'galaxywhale',type:'avatar',name:'حوت المجرة',icon:'galaxywhale',rarity:'حصري',eur:0,excl:'award'},
{id:'volcanoape',type:'avatar',name:'الغوريلا البركانية',icon:'volcanoape',rarity:'حصري',eur:0,excl:'award'},
{id:'crystaldeer',type:'avatar',name:'الغزال الكريستالي',icon:'crystaldeer',rarity:'حصري',eur:0,excl:'award'},
{id:'shadowpanther',type:'avatar',name:'فهد الظل',icon:'shadowpanther',rarity:'حصري',eur:0,excl:'award'},
{id:'frame-champion',type:'frame',name:'إطار كأس البطولة',icon:'trophy',rarity:'حصري',eur:0,excl:'award'},
{id:'frame-stormcrown',type:'frame',name:'إطار تاج العاصفة',icon:'bolt',rarity:'حصري',eur:0,excl:'award'},
{id:'frame-galaxychamp',type:'frame',name:'إطار بطل المجرة',icon:'sparkles',rarity:'حصري',eur:0,excl:'award'},
{id:'frame-diamondking',type:'frame',name:'إطار الملك الماسي',icon:'gem',rarity:'حصري',eur:0,excl:'award'},
{id:'title-dailyperfect',type:'title',name:'كامل اليوم',icon:'check',rarity:'حصري',eur:0,excl:'award'},
{id:'title-diamondmind',type:'title',name:'العقل الماسي',icon:'gem',rarity:'حصري',eur:0,excl:'award'},
];
const MODES=[['know','ماذا تعرف؟'],['bell','الجرس'],['picture','الصورة والكلمة'],['tf','صح أم خطأ'],['order','رتّبها'],['quote','من القائل؟'],['proverb','أكمل المثل'],['category','تحدي الفئة'],['flags','أعلام ومعالم'],['deen','دين وقرآن'],['kids','العقول الصغيرة'],['golden','الجولة الذهبية']];
const ROUNDS={know:1,auction:3,bell:5,picture:4,tf:5,order:3,quote:4,proverb:4,category:4,flags:5,deen:5,kids:8,golden:3};
const BOT_ID=-1;
const DIFFS={easy:{name:'سهل',acc:.45,delay:[3500,7000],bell:[3000,6500],bid:.45,bonus:10},medium:{name:'متوسط',acc:.65,delay:[2200,4500],bell:[1800,4000],bid:.65,bonus:25},hard:{name:'صعب',acc:.82,delay:[1400,3000],bell:[1000,2500],bid:.85,bonus:50},pro:{name:'محترف',acc:.93,delay:[800,1800],bell:[600,1500],bid:.95,bonus:100}};
const diffOf=st=>DIFFS[st.difficulty]||DIFFS.medium;
const randIn=([a,b])=>a+Math.random()*(b-a);

const now=()=>Date.now();
async function hash(p){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('sabaq30:'+p));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
const token=()=>[...crypto.getRandomValues(new Uint8Array(24))].map(x=>x.toString(16).padStart(2,'0')).join('');
function priceFor(item,country){const c=COUNTRIES[country]||COUNTRIES.EU;let v=item.eur*c.factor*c.rate;v=c.rate>=100?Math.round(v/500)*500:Math.round(v*100)/100;return{amount:v,currency:c.cur,eur:item.eur,stars:Math.round(item.eur*1000)}}

const isEmailLike=s=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s||'').trim());
const isPhoneLike=s=>/^[+\d][\d\s\-()]{6,}$/.test(String(s||'').trim());
function displayName(u){const n=String((u&&u.name)||'').trim();if(n&&n!=='لاعب'&&n!==u.username&&!isEmailLike(n)&&!isPhoneLike(n))return n;return 'لاعب '+(u&&u.id?u.id:'')}
function validNickname(n){n=String(n||'').trim();return n.length>=2&&n.length<=24&&!isEmailLike(n)&&!isPhoneLike(n)&&!/[<>@]/.test(n)?n:null}
function titleName(t){t=String(t||'').trim();if(!t)return 'لاعب جديد';const it=ITEMS.find(i=>i.id===t);if(it)return it.type==='title'?it.name:'لاعب جديد';return t==='بطل المزاد'?'بطل التحدي':/^[a-z0-9-]+$/i.test(t)?'لاعب جديد':t}
function pubUser(u){return{id:u.id,name:displayName(u),country:u.country,stars:u.stars,points:u.points,games:u.games,wins:u.wins,avatar:u.avatar,frame:u.frame,title:titleName(u.title),dev:!!u.dev,nameColor:u.name_color||'',profileBg:u.profile_bg||'',level:1+Math.floor(u.points/500)}}
const json=(code,obj)=>new Response(JSON.stringify(obj),{status:code,headers:{'Content-Type':'application/json; charset=utf-8'}});
let DB;let ENV={};
const one=async(sql,...a)=>DB.prepare(sql).bind(...a).first();
const all=async(sql,...a)=>(await DB.prepare(sql).bind(...a).all()).results;
const run=async(sql,...a)=>DB.prepare(sql).bind(...a).run();
const owned=async uid=>(await all('SELECT item FROM purchases WHERE user_id=?',uid)).map(r=>r.item);
async function auth(req){const t=(req.headers.get('authorization')||'').replace('Bearer ','');if(!t)return null;const s=await one('SELECT user_id FROM sessions WHERE token=?',t);if(!s)return null;return one('SELECT * FROM users WHERE id=?',s.user_id)}
async function getRoom(code){const r=await one('SELECT * FROM rooms WHERE code=?',code);if(!r)return null;r.state=JSON.parse(r.state);return r}
const saveRoom=r=>run('UPDATE rooms SET state=? WHERE code=?',JSON.stringify(r.state),r.code);
async function playersOf(st){const humans=st.players.filter(id=>id!==BOT_ID);
  const rows=humans.length?await all(`SELECT * FROM users WHERE id IN (${humans.map(()=>'?').join(',')})`,...humans):[];
  const byId={};rows.forEach(u=>byId[u.id]=u);
  return st.players.map(id=>id===BOT_ID
    ?{id:BOT_ID,name:'الكمبيوتر '+(diffOf(st).name),country:'',stars:0,points:0,games:0,wins:0,avatar:'robot',frame:'frame-ice',title:'خصمك',dev:false,level:5,score:st.scores[id]||0,ready:true,bot:true}
    :(byId[id]?{...pubUser(byId[id]),score:st.scores[id]||0,ready:!!st.ready?.[id]}:null)).filter(Boolean)}
let seenReady=false;
async function ensureSeen(){if(seenReady)return;await run('CREATE TABLE IF NOT EXISTS seen_questions(user_id INTEGER,qkey TEXT,seen_at INTEGER,PRIMARY KEY(user_id,qkey))');await run('CREATE TABLE IF NOT EXISTS generated_questions(qkey TEXT PRIMARY KEY,cat TEXT,q TEXT,options TEXT,answer INTEGER,created INTEGER)');seenReady=true}
const humansOf=st=>st.players.filter(id=>id>0);
async function loadSeen(st){await ensureSeen();const humans=humansOf(st);
  if(!humans.length){st.seen=[];return}
  const rows=await all(`SELECT DISTINCT qkey FROM seen_questions WHERE user_id IN (${humans.map(()=>'?').join(',')})`,...humans);
  st.seen=rows.map(r=>r.qkey)}
async function freshQuestion(st,mode,cat){
  if(!st.seen)await loadSeen(st);
  st.expertRound=!!(mode==='category'&&cat&&(st.expertCats||[]).includes(cat));let q=Q.newQuestion(mode,cat,new Set(st.seen),mode==='kids'?(st.kidsAge||'8-10'):(st.expertRound?'pro':(st.difficulty||'medium')));
  if(q.exhausted){ // استُنفد البنك: إعادة خلط من جديد
    await ensureSeen();const humans=humansOf(st);
    if(humans.length)await run(`DELETE FROM seen_questions WHERE qkey LIKE ? AND user_id IN (${humans.map(()=>'?').join(',')})`,mode+'|%',...humans);st.seen=st.seen.filter(k=>!k.startsWith(mode+'|'));
    q=Q.newQuestion(mode,cat,new Set(st.seen),mode==='kids'?(st.kidsAge||'8-10'):(st.expertRound?'pro':(st.difficulty||'medium')));
  }
  st.seen.push(q.key);await ensureSeen();try{await run('INSERT OR IGNORE INTO generated_questions VALUES(?,?,?,?,?,?)',q.key,q.cat||mode,q.q,JSON.stringify(q.options||[]),q.answer??-1,now())}catch(e){}
  for(const id of humansOf(st))await run('INSERT OR IGNORE INTO seen_questions VALUES(?,?,?)',id,q.key,now());
  return q;
}
function scheduleBot(st){st.qid=(st.qid||0)+1;const d=diffOf(st);st.botAt=now()+randIn(st.mode==='bell'?d.bell:d.delay)}
async function startRound(st){
  const mode=st.modes[st.modeIndex];
  st.mode=mode;st.phase='question';st.answers={};st.buzz=null;st.bids={};st.passed={};st.currentBid=0;st.bidder=null;st.picks=[];st.reveal=null;st.auctionPicking=false;st.knowFlash=null;st.knowWinner=null;
  if(mode==='category'&&st.round===0&&!st.category){st.phase='pickcat';st.question=null;st.deadline=now()+15000;st.catPicks={};scheduleBot(st);return}
  st.question=await freshQuestion(st,mode,st.category);
  st.deadline=mode==='kids'?now()+7*24*3600*1000:now()+(mode==='auction'||mode==='tf'?20000:mode==='know'?KNOW_TIME:30000);
  if(mode==='know'){st.knowErrors={};st.players.forEach(id=>st.knowErrors[id]=0);st.knowTurn=st.players[0]}
  scheduleBot(st);
}

const KNOW_TIME=10000,KNOW_MAX_ERRORS=3,KNOW_WIN_POINTS=30;
function knowAlive(st){return st.players.filter(id=>(st.knowErrors?.[id]||0)<KNOW_MAX_ERRORS)}
async function knowNext(st){
  const alive=knowAlive(st);
  if(alive.length<=1){const w=alive[0]||null;if(w)st.scores[w]=(st.scores[w]||0)+KNOW_WIN_POINTS;st.knowWinner=w;st.phase='reveal';st.reveal={correctText:'نقطة الجولة للفائز',answer:null,knowWinner:w};st.deadline=now()+3000;return}
  let i=st.players.indexOf(st.knowTurn);
  do{i=(i+1)%st.players.length}while((st.knowErrors[st.players[i]]||0)>=KNOW_MAX_ERRORS);
  st.knowTurn=st.players[i];st.question=await freshQuestion(st,'know');st.answers={};st.knowFlash=null;st.phase='question';st.deadline=now()+KNOW_TIME;scheduleBot(st);
}
function knowJudge(st,choice){
  const pid=st.knowTurn,correct=choice!==null&&choice!==undefined&&choice===st.question.answer;
  if(!correct)st.knowErrors[pid]=(st.knowErrors[pid]||0)+1;
  st.knowFlash={player:pid,choice:choice??null,correct,answer:st.question.answer,correctText:st.question.options[st.question.answer],timeout:choice===null||choice===undefined,errors:st.knowErrors[pid]};
  recordAnswerDelta(st,pid,st.question.cat||'ماذا تعرف؟',correct);st.phase='knowflash';st.deadline=now()+800;
  return st.knowFlash;
}

/* ===== إضافات 2026-12-29: سلسلة فوز، بطاقة لاعب، خبير، سؤال اليوم، تحديات، غرفة سريعة ===== */
function emptyPlayStats(){return{winStreak:0,bestStreak:0,answered:0,correct:0,cats:{}}}
async function getPlayStats(uid){const v=await kvGet(uid,'playStats');return v&&typeof v==='object'?{...emptyPlayStats(),...v,cats:v.cats||{}}:emptyPlayStats()}
async function savePlayStats(uid,v){await kvSet(uid,'playStats',v);return v}
function expertCatsOf(stats){return Object.entries(stats.cats||{}).filter(([,c])=>c.correct>=25&&c.answered>0&&c.correct/c.answered>=.7).map(([k])=>k)}
function strongestCatOf(stats){const rows=Object.entries(stats.cats||{}).filter(([,c])=>c.answered>0).sort((a,b)=>(b[1].correct-a[1].correct)||((b[1].correct/b[1].answered)-(a[1].correct/a[1].answered)));return rows.length?{cat:rows[0][0],answered:rows[0][1].answered,correct:rows[0][1].correct,accuracy:Math.round(rows[0][1].correct/rows[0][1].answered*100)}:null}
function recordAnswerDelta(st,id,cat,correct){if(!id||id<0)return;st.statDelta=st.statDelta||{};const d=st.statDelta[id]=st.statDelta[id]||{answered:0,correct:0,cats:{}};d.answered++;if(correct)d.correct++;const k=String(cat||'عام').slice(0,40);const c=d.cats[k]=d.cats[k]||{answered:0,correct:0};c.answered++;if(correct)c.correct++}
async function applyAnswerDelta(uid,d){if(!d)return getPlayStats(uid);const v=await getPlayStats(uid);v.answered+=d.answered||0;v.correct+=d.correct||0;for(const[k,c]of Object.entries(d.cats||{})){const x=v.cats[k]=v.cats[k]||{answered:0,correct:0};x.answered+=c.answered||0;x.correct+=c.correct||0}return savePlayStats(uid,v)}
async function playerCardData(u){const stats=await getPlayStats(u.id);const fresh=await one('SELECT * FROM users WHERE id=?',u.id)||u;return{user:pubUser(fresh),league:leagueOf(fresh.points),winStreak:stats.winStreak||0,bestStreak:stats.bestStreak||0,answered:stats.answered||0,correct:stats.correct||0,accuracy:stats.answered?Math.round(stats.correct/stats.answered*100):0,strongest:strongestCatOf(stats),expertCats:expertCatsOf(stats),expertProgress:Object.entries(stats.cats||{}).map(([cat,c])=>({cat,correct:c.correct,answered:c.answered,accuracy:c.answered?Math.round(c.correct/c.answered*100):0,need:25,unlocked:c.correct>=25&&c.answered>0&&c.correct/c.answered>=.7})).sort((a,b)=>b.correct-a.correct).slice(0,6)}}
async function questionOfDay(day){let q=await kvGet(0,'qod:'+day);if(q&&q.q)return q;const seen=new Set();let item=Q.newQuestion('know',null,seen,'hard');let guard=0;while((item.exhausted||!item.options||item.options.length<2)&&guard++<20)item=Q.newQuestion('know',null,seen,'hard');q={day,q:item.q,options:item.options,answer:item.answer,cat:item.cat||'عام',visual:item.visual||null,reward:100};await kvSet(0,'qod:'+day,q);return q}
async function pendingChallengeCount(uid){await ensureFeatures();const r=await one("SELECT COUNT(*) AS c FROM challenges WHERE to_id=? AND status='pending'",uid);return r?r.c:0}
async function loadExpertCats(st){const set=new Set();for(const id of humansOf(st)){const stats=await getPlayStats(id);expertCatsOf(stats).forEach(c=>set.add(c))}st.expertCats=[...set];return st.expertCats}
async function startRoomState(r){const st=r.state;st.modes=(st.modes||[]).filter(m=>MODES.some(x=>x[0]===m));if(!st.modes.length)st.modes=['know','bell','tf'];st.scores={};st.players.forEach(id=>st.scores[id]=0);st.modeIndex=0;st.round=0;st.category=null;st.statDelta={};st.streakInfo={};st.finishedApplied=false;await loadSeen(st);await loadExpertCats(st);await startRound(st);await saveRoom(r)}

async function finishMatch(st){
  if(st.finishedApplied)return;st.finishedApplied=true;st.phase='finished';
  const sorted=[...st.players].sort((a,b)=>(st.scores[b]||0)-(st.scores[a]||0));
  st.teamScores=teamScores(st);st.winnerTeam=st.teamMode?(st.teamScores[0]===st.teamScores[1]?null:(st.teamScores[0]>st.teamScores[1]?0:1)):null;
  const isWinner=id=>st.teamMode?st.teams?.[id]===st.winnerTeam:id===sorted[0];
  st.winner=st.teamMode?(sorted.find(id=>isWinner(id))??sorted[0]):sorted[0];
  st.soloBonus=st.solo&&st.winner!==BOT_ID?diffOf(st).bonus:0;
  const soleWinner=!st.teamMode&&sorted.length>1&&(st.scores[sorted[0]]||0)>(st.scores[sorted[1]]||0);
  st.streakInfo={};
  for(const id of st.players){if(id===BOT_ID)continue;const won=st.teamMode?isWinner(id):soleWinner&&id===sorted[0];const stats=await applyAnswerDelta(id,st.statDelta&&st.statDelta[id]);stats.winStreak=won?(stats.winStreak||0)+1:0;stats.bestStreak=Math.max(stats.bestStreak||0,stats.winStreak);await savePlayStats(id,stats);const streakBonus=won?Math.min(100,stats.winStreak*10):0;st.streakInfo[id]={streak:stats.winStreak,best:stats.bestStreak,bonus:streakBonus};const bonus=(isWinner(id)?50+(st.solo?diffOf(st).bonus:0):0)+streakBonus;
   const inv=await getInv(id);const mult=inv.boostActive?2:1;if(mult===2){delete inv.boostActive;await setInv(id,inv);st.boostUsed=st.boostUsed||{};st.boostUsed[id]=true}
   await run('UPDATE users SET points=points+?,stars=stars+?,games=games+1,wins=wins+? WHERE id=?',(st.scores[id]||0)*mult,((st.scores[id]||0)+bonus)*mult,isWinner(id)?1:0,id);await recordWeekly(id,(st.scores[id]||0)*mult,isWinner(id));if(isWinner(id)){if(st.solo&&(st.difficulty==='hard'||st.difficulty==='pro'))await bumpStat(id,'soloHardWins');if(st.solo&&st.difficulty==='pro')await bumpStat(id,'soloProWins');if(!st.solo)await bumpStat(id,'pvpWins')}await checkAwards(id)}
}
async function advance(st){
  st.round++;
  if(st.round>=ROUNDS[st.modes[st.modeIndex]]){st.modeIndex++;st.round=0;st.category=null;
    if(st.modeIndex>=st.modes.length)return finishMatch(st);}
  await startRound(st);
}
function reveal(st){
  const mode=st.mode,q=st.question;let correctText='';
  if(mode==='auction'){
    const good=st.picks.filter(p=>q.good.includes(p)).length;
    const pts=st.bidder&&good>=st.currentBid?30:0;
    if(st.bidder)st.scores[st.bidder]=(st.scores[st.bidder]||0)+(pts||-10);
    correctText=`أصاب ${good} من ${st.currentBid}`;
  }else if(mode==='order'){
    for(const id of st.players){const a=st.answers[id];const ok=!!(a&&JSON.stringify(a)===JSON.stringify(q.correct));if(a)recordAnswerDelta(st,id,q.cat||'رتّبها',ok);if(ok)st.scores[id]=(st.scores[id]||0)+20}
    correctText=q.correct.join(' ← ');
  }else{
    const base=mode==='golden'?30:mode==='category'?(st.expertRound?30:20):10;
    for(const id of st.players){const a=st.answers[id];if(a&&a.choice!==undefined)recordAnswerDelta(st,id,q.cat||mode,a.choice===q.answer);if(a&&a.choice===q.answer){const speed=mode==='kids'?0:Math.max(0,Math.round((st.deadline-a.at)/3000));st.scores[id]=(st.scores[id]||0)+base+speed}else if(mode==='bell'&&a&&a.choice!==undefined)st.scores[id]=(st.scores[id]||0)-5}
    correctText=q.options[q.answer];
  }
  st.phase='reveal';st.reveal={correctText,answer:q.answer};st.deadline=now()+(mode==='tf'?1200:3500);
}
function botChoice(st){const q=st.question,d=diffOf(st);
  if(Math.random()<d.acc)return q.answer;
  const wrong=q.options.map((_,i)=>i).filter(i=>i!==q.answer);return wrong[Math.floor(Math.random()*wrong.length)]}
function botPass(st){st.passed[BOT_ID]=true;
  if(st.players.every(id=>st.passed[id]||id===st.bidder)&&st.bidder){st.auctionPicking=true;st.deadline=now()+30000;scheduleBot(st)}
  else if(st.players.every(id=>st.passed[id]))reveal(st)}
function botTick(st){
  if(!st.solo||st.phase==='lobby'||st.phase==='finished'||st.phase==='reveal'||st.phase==='knowflash')return;
  if(now()<(st.botAt||0))return;
  const d=diffOf(st);
  if(st.phase==='pickcat'){st.catPicks[BOT_ID]='جغرافيا';return}
  if(st.phase!=='question')return;
  if(st.mode==='know'){if(st.knowTurn===BOT_ID)knowJudge(st,botChoice(st));return}
  if(st.mode==='auction'){
    if(st.auctionPicking){if(st.bidder===BOT_ID){const good=Q.shuffle(st.question.good),bad=Q.shuffle(st.question.options.filter(o=>!st.question.good.includes(o)));
      const goodCount=Math.random()<d.acc?st.currentBid:Math.max(0,st.currentBid-1);
      st.picks=[...good.slice(0,goodCount),...bad.slice(0,st.currentBid-goodCount)];reveal(st)}return}
    if(st.bidder===BOT_ID||st.passed[BOT_ID])return;
    const target=Math.max(1,Math.round(st.question.good.length*d.bid));
    if(st.currentBid>=target){botPass(st);return}
    st.currentBid=Math.min(target,st.currentBid+(Math.random()<.3?2:1));st.bidder=BOT_ID;st.deadline=now()+12000;
    st.botAt=now()+randIn(d.delay);return;
  }
  if(st.mode==='bell'){if(!st.buzz){st.buzz=BOT_ID;st.answers[BOT_ID]={choice:botChoice(st),at:now()};reveal(st)}return}
  if(st.mode==='kids'&&!st.players.some(id=>id>0&&st.answers[id]))return; // بلا ضغط: الكمبيوتر ينتظر الطفل
  if(st.answers[BOT_ID])return;
  if(st.mode==='order'){st.answers[BOT_ID]=Math.random()<d.acc?[...st.question.correct]:Q.shuffle(st.question.items);return}
  st.answers[BOT_ID]={choice:botChoice(st),at:now()};
}
async function tick(st){
  if(!st||st.phase==='lobby'||st.phase==='finished')return;
  botTick(st);
  if(st.phase==='pickcat'&&st.solo&&st.catPicks&&st.catPicks[st.host]){
    st.category=st.catPicks[st.host];st.question=await freshQuestion(st,'category',st.category);st.phase='question';st.deadline=now()+30000;scheduleBot(st);return}
  if(now()<st.deadline){
    if(st.phase==='question'&&st.mode!=='auction'&&st.mode!=='bell'&&st.mode!=='know'){
      const answered=st.players.filter(id=>st.answers[id]).length;
      if(answered>=st.players.length)reveal(st);
    }
    return;
  }
  if(st.phase==='knowflash'){await knowNext(st);return}
  if(st.phase==='question'&&st.mode==='know'){knowJudge(st,null);return}
  if(st.phase==='pickcat'){const picks=Object.values(st.catPicks||{});st.category=picks[0]||'جغرافيا';st.question=await freshQuestion(st,'category',st.category);st.phase='question';st.deadline=now()+30000;scheduleBot(st);return}
  if(st.phase==='question'){
    if(st.mode==='kids')return; // أطفال: بلا مهلة نهائيًا
    if(st.mode==='auction'&&st.bidder&&!st.auctionPicking){st.auctionPicking=true;st.deadline=now()+30000;return}
    reveal(st);return;
  }
  if(st.phase==='reveal')await advance(st);
}

/* ===== MindRace features: daily, tournament, leagues, rewards ===== */
const LEAGUES=[{id:'bronze',name:'البرونزي',icon:'medal',min:0},{id:'silver',name:'الفضي',icon:'medal',min:1000},{id:'gold',name:'الذهبي',icon:'medal',min:3000},{id:'diamond',name:'الماسي',icon:'gem',min:7000}];
const leagueOf=pts=>[...LEAGUES].reverse().find(l=>pts>=l.min)||LEAGUES[0];
const dayKey=(t=now())=>new Date(t).toISOString().slice(0,10);
function weekKey(t=now()){const d=new Date(t);const day=(d.getUTCDay()+6)%7;d.setUTCDate(d.getUTCDate()-day);return d.toISOString().slice(0,10)}
let featReady=false;
async function ensureFeatures(){if(featReady)return;
 await run('CREATE TABLE IF NOT EXISTS feature_claims(user_id INTEGER,key TEXT,created INTEGER,PRIMARY KEY(user_id,key))');
 await run('CREATE TABLE IF NOT EXISTS feature_kv(user_id INTEGER,key TEXT,value TEXT,PRIMARY KEY(user_id,key))');
 await run('CREATE TABLE IF NOT EXISTS daily_results(user_id INTEGER,day TEXT,score INTEGER,correct INTEGER,total INTEGER,created INTEGER,PRIMARY KEY(user_id,day))');
 try{await run("ALTER TABLE users ADD COLUMN name_color TEXT DEFAULT ''")}catch(e){}
 try{await run("ALTER TABLE users ADD COLUMN profile_bg TEXT DEFAULT ''")}catch(e){}
 await run('CREATE TABLE IF NOT EXISTS challenges(id INTEGER PRIMARY KEY,from_id INTEGER,to_id INTEGER,room_code TEXT,status TEXT,created INTEGER)');
 await run('CREATE TABLE IF NOT EXISTS weekly_scores(user_id INTEGER,week TEXT,points INTEGER DEFAULT 0,wins INTEGER DEFAULT 0,games INTEGER DEFAULT 0,PRIMARY KEY(user_id,week))');
 featReady=true}
async function kvGet(uid,k){await ensureFeatures();const r=await one('SELECT value FROM feature_kv WHERE user_id=? AND key=?',uid,k);try{return r?JSON.parse(r.value):null}catch{return null}}
async function kvSet(uid,k,v){await ensureFeatures();await run('INSERT INTO feature_kv VALUES(?,?,?) ON CONFLICT(user_id,key) DO UPDATE SET value=excluded.value',uid,k,JSON.stringify(v))}
async function claimed(uid,k){await ensureFeatures();return !!(await one('SELECT key FROM feature_claims WHERE user_id=? AND key=?',uid,k))}
async function claim(uid,k){await ensureFeatures();const r=await run('INSERT OR IGNORE INTO feature_claims VALUES(?,?,?)',uid,k,now());return (r.meta?.changes??r.changes??1)>0}
async function recordWeekly(uid,pts,win){await ensureFeatures();await run('INSERT INTO weekly_scores VALUES(?,?,?,?,1) ON CONFLICT(user_id,week) DO UPDATE SET points=points+excluded.points,wins=wins+excluded.wins,games=games+1',uid,weekKey(),Math.max(0,pts||0),win?1:0)}
async function weeklyRows(week){await ensureFeatures();const rows=await all('SELECT w.*,u.username,u.name,u.avatar,u.frame,u.title,u.points AS total_points FROM weekly_scores w JOIN users u ON u.id=w.user_id WHERE w.week=? ORDER BY w.points DESC,w.wins DESC LIMIT 20',week);
 return rows.map(r=>({id:r.user_id,name:displayName({id:r.user_id,username:r.username,name:r.name}),avatar:r.avatar,frame:r.frame,title:titleName(r.title),points:r.total_points,weeklyPoints:r.points,wins:r.wins,games:r.games,league:leagueOf(r.total_points)}))}
async function hubData(u){await ensureFeatures();const day=dayKey(),week=weekKey();
 const daily=await one('SELECT * FROM daily_results WHERE user_id=? AND day=?',u.id,day);
 const weekly=await one('SELECT * FROM weekly_scores WHERE user_id=? AND week=?',u.id,week);
 const streak=await kvGet(u.id,'loginStreak')||{count:0,last:''};const card=await playerCardData(u);
 return{day,week,league:leagueOf(u.points),leagues:LEAGUES,nextLeague:LEAGUES.find(l=>l.min>u.points)||null,
 dailyDone:!!daily,dailyScore:daily?daily.score:null,loginClaimed:await claimed(u.id,'login:'+day),loginStreak:streak.count||0,
 wheelSpun:await claimed(u.id,'wheel:'+day),weeklyPoints:weekly?weekly.points:0,weeklyWins:weekly?weekly.wins:0,
 winStreak:card.winStreak,bestStreak:card.bestStreak,accuracy:card.accuracy,strongest:card.strongest,expertCats:card.expertCats,pendingChallenges:await pendingChallengeCount(u.id),qodDone:await claimed(u.id,'qod:'+day),promotion:(weekly?weekly.points:0)>=500?'مرشح للصعود هذا الأسبوع':(weekly?weekly.points:0)>=150?'في منطقة الأمان':'اجمع 150 نقطة أسبوعية لتأمين مكانك'}}

/* ===== جوائز حصرية للمسابقات: تُربح باللعب فقط، لا تُشترى لا بالنجوم ولا بالمصاري ===== */
const AWARDS=[
 {item:'champowl',stat:'soloHardWins',need:3,desc:'فز 3 مباريات ضد الكمبيوتر بمستوى صعب'},
 {item:'cyberfox',stat:'soloProWins',need:1,desc:'فز مباراة ضد الكمبيوتر بمستوى محترف'},
 {item:'frame-stormcrown',stat:'soloProWins',need:5,desc:'فز 5 مباريات ضد الكمبيوتر بمستوى محترف'},
 {item:'shadowpanther',stat:'pvpWins',need:5,desc:'فز 5 مباريات ضد لاعبين حقيقيين'},
 {item:'frame-champion',stat:'pvpWins',need:15,desc:'فز 15 مباراة ضد لاعبين حقيقيين'},
 {item:'crystaldeer',stat:'dailyDone',need:3,desc:'أكمل التحدي اليومي 3 مرات'},
 {item:'title-dailyperfect',stat:'dailyPerfect',need:1,desc:'جيب العلامة الكاملة بالتحدي اليومي (كل الأسئلة صح)'},
 {item:'galaxywhale',stat:'weeklyBest',need:500,desc:'اجمع 500 نقطة ببطولة أسبوع واحد'},
 {item:'frame-galaxychamp',stat:'weeklyBest',need:1500,desc:'اجمع 1500 نقطة ببطولة أسبوع واحد'},
 {item:'volcanoape',stat:'points',need:3000,desc:'اوصل للدوري الذهبي (3000 نقطة)'},
 {item:'title-diamondmind',stat:'points',need:7000,desc:'اوصل للدوري الماسي (7000 نقطة)'},
 {item:'frame-diamondking',stat:'totalWins',need:25,desc:'فز 25 مباراة إجمالًا'},
];
async function awardStats(uid){
 const u=await one('SELECT points,wins FROM users WHERE id=?',uid);
 const st=await kvGet(uid,'awardStats')||{};
 let wk=null;try{wk=await one('SELECT MAX(points) AS m FROM weekly_scores WHERE user_id=?',uid)}catch(e){}
 return{soloHardWins:st.soloHardWins||0,soloProWins:st.soloProWins||0,pvpWins:st.pvpWins||0,dailyDone:st.dailyDone||0,dailyPerfect:st.dailyPerfect||0,weeklyBest:Math.max(st.weeklyBest||0,(wk&&wk.m)||0),points:(u&&u.points)||0,totalWins:(u&&u.wins)||0};
}
async function bumpStat(uid,key,n=1){const st=await kvGet(uid,'awardStats')||{};st[key]=(st[key]||0)+n;await kvSet(uid,'awardStats',st);return st}
async function checkAwards(uid){
 await ensureFeatures();
 const stats=await awardStats(uid);const have=await owned(uid);const granted=[];
 for(const a of AWARDS){if(stats[a.stat]>=a.need&&!have.includes(a.item)){await run('INSERT OR IGNORE INTO purchases VALUES(?,?)',uid,a.item);granted.push(a.item)}}
 return granted;
}
async function awardsData(u){
 await checkAwards(u.id);
 const stats=await awardStats(u.id);const have=await owned(u.id);
 return{stats,awards:AWARDS.map(a=>{const it=ITEMS.find(i=>i.id===a.item);return{item:a.item,name:it?it.name:a.item,type:it?it.type:'avatar',icon:it?it.icon:'trophy',desc:a.desc,need:a.need,progress:Math.min(stats[a.stat]||0,a.need),unlocked:have.includes(a.item)||!!u.dev}})};
}
const BAD_WORDS=['كس','طيز','شرموط','قحبة','منيوك','fuck','shit','bitch'];
const cleanChat=s=>{let t=String(s||'').trim().slice(0,160);for(const w of BAD_WORDS)t=t.split(w).join('***');return t};
function teamScores(st){const t=[0,0];if(st.teams)for(const id of st.players){const tm=st.teams[id];if(tm===0||tm===1)t[tm]+=st.scores[id]||0}return t}

async function dailyStandings(day){await ensureFeatures();const rows=await all('SELECT d.*,u.username,u.name,u.avatar,u.frame FROM daily_results d JOIN users u ON u.id=d.user_id WHERE d.day=? ORDER BY d.score DESC,d.correct DESC LIMIT 10',day);
 return rows.map(r=>({id:r.user_id,name:displayName({id:r.user_id,username:r.username,name:r.name}),avatar:r.avatar,frame:r.frame,score:r.score,correct:r.correct,total:r.total}))}

const CONSUMABLES=['help-fifty','help-time','help-skip','help-second','boost-x2','wheel-extra','daily-retry'];
async function getInv(uid){return await kvGet(uid,'inv')||{}}
async function setInv(uid,inv){await kvSet(uid,'inv',inv);return inv}
async function addInv(uid,id,n=1){const inv=await getInv(uid);inv[id]=(inv[id]||0)+n;return setInv(uid,inv)}
async function consumeInv(uid,id){const inv=await getInv(uid);if(!(inv[id]>0))return null;inv[id]--;if(inv[id]<=0)delete inv[id];await setInv(uid,inv);return inv}
async function dailyFinish(u,sess,day){
 const prev=sess.prevScore||0;const reward=Math.max(0,sess.score-prev);
 const existing=await one('SELECT * FROM daily_results WHERE user_id=? AND day=?',u.id,day);
 if(!existing)await run('INSERT INTO daily_results VALUES(?,?,?,?,?,?)',u.id,day,sess.score,sess.correct,sess.qs.length,now());
 else if(sess.score>existing.score)await run('UPDATE daily_results SET score=?,correct=?,total=? WHERE user_id=? AND day=?',sess.score,sess.correct,sess.qs.length,u.id,day);
 if(reward>0){await run('UPDATE users SET stars=stars+?,points=points+? WHERE id=?',reward,reward,u.id);await recordWeekly(u.id,reward,false)}
 if(!existing){if(sess.statDelta)await applyAnswerDelta(u.id,sess.statDelta[u.id]);await bumpStat(u.id,'dailyDone');if(sess.correct>=sess.qs.length)await bumpStat(u.id,'dailyPerfect')}
 await checkAwards(u.id);
 return reward}
async function useItemLogic(b,u){
 const item=ITEMS.find(i=>i.id===b.item);if(!item||!CONSUMABLES.includes(item.id))return[400,{error:'عنصر غير قابل للاستخدام'}];
 const day=dayKey();
 if(item.id==='boost-x2'){const inv=await getInv(u.id);if(inv.boostActive)return[400,{error:'المضاعفة مفعّلة أصلًا لمباراتك الجاية'}];
  const left=await consumeInv(u.id,item.id);if(!left)return[400,{error:'ما عندك هالعنصر، اشتريه من المتجر'}];
  left.boostActive=1;await setInv(u.id,left);return[200,{ok:true,inventory:left,message:'مضاعفة x2 مفعّلة لمباراتك الجاية'}]}
 if(item.id==='daily-retry'){const done=await one('SELECT * FROM daily_results WHERE user_id=? AND day=?',u.id,day);
  if(!done)return[400,{error:'لسا ما خلصت تحدي اليوم، العبه أولًا'}];
  const left=await consumeInv(u.id,item.id);if(!left)return[400,{error:'ما عندك هالعنصر، اشتريه من المتجر'}];
  await kvSet(u.id,'daily:'+day,null);await kvSet(u.id,'dailyPrev:'+day,done.score);
  return[200,{ok:true,inventory:left,message:'جاهز تعيد التحدي اليومي'}]}
 if(item.id==='wheel-extra')return[400,{error:'لفة العجلة الإضافية تُستخدم من صفحة الجوائز لما تدوّر'}];
 if(b.context==='daily'){
  let sess=await kvGet(u.id,'daily:'+day);
  if(!sess||sess.idx>=sess.qs.length)return[400,{error:'لا تحدي جارٍ'}];
  const cur=sess.qs[sess.idx];
  if(item.id==='help-time')return[400,{error:'التحدي اليومي بلا عدّاد، الوقت الإضافي للعب الفردي'}];
  if(item.id==='help-fifty'){if(sess.fiftyIdx===sess.idx)return[400,{error:'استخدمت الحذف على هالسؤال'}];
   const left=await consumeInv(u.id,item.id);if(!left)return[400,{error:'ما عندك هالعنصر، اشتريه من المتجر'}];
   const wrong=cur.options.map((_,i)=>i).filter(i=>i!==cur.answer).sort(()=>Math.random()-.5).slice(0,2);
   sess.fiftyIdx=sess.idx;sess.removed=wrong;await kvSet(u.id,'daily:'+day,sess);
   return[200,{ok:true,removed:wrong,inventory:left}]}
  if(item.id==='help-second'){if(sess.secondArmed)return[400,{error:'الفرصة الثانية مفعّلة أصلًا'}];
   const left=await consumeInv(u.id,item.id);if(!left)return[400,{error:'ما عندك هالعنصر، اشتريه من المتجر'}];
   sess.secondArmed=true;await kvSet(u.id,'daily:'+day,sess);
   return[200,{ok:true,inventory:left,message:'فرصة ثانية مفعّلة'}]}
  if(item.id==='help-skip'){const left=await consumeInv(u.id,item.id);if(!left)return[400,{error:'ما عندك هالعنصر، اشتريه من المتجر'}];
   sess.idx++;sess.removed=null;sess.fiftyIdx=null;sess.secondArmed=false;
   let finished=false,reward=0;
   if(sess.idx>=sess.qs.length){finished=true;sess.prevScore=await kvGet(u.id,'dailyPrev:'+day)||0;reward=await dailyFinish(u,sess,day)}
   await kvSet(u.id,'daily:'+day,sess);
   return[200,{ok:true,inventory:left,finished,reward,score:sess.score,idx:sess.idx,total:sess.qs.length,
    question:!finished?{q:sess.qs[sess.idx].q,options:sess.qs[sess.idx].options,cat:sess.qs[sess.idx].cat,visual:sess.qs[sess.idx].visual||null}:null,
    standings:finished?await dailyStandings(day):undefined}]}
 }
 // room helpers: solo only for fairness
 const r=await getRoom(b.code);if(!r)return[404,{error:'الغرفة غير موجودة'}];const st=r.state;await tick(st);
 if(!st.solo)return[403,{error:'المساعدات باللعب الفردي والتحدي اليومي بس، مشان العدالة مع رفقاتك'}];
 if(st.phase!=='question'||!st.question)return[400,{error:'استخدم المساعدة أثناء السؤال'}];
 if(['auction','order'].includes(st.mode))return[400,{error:'هالمساعدة ما بتشتغل بهالطور'}];
 if(st.mode==='know'&&st.knowTurn!==u.id)return[400,{error:'مو دورك'}];
 if(st.mode==='bell'&&item.id!=='help-time'&&st.buzz!==u.id)return[400,{error:'اكبس الجرس أولًا'}];
 const qid=st.qid||0;st.help=st.help||{};
 if(item.id==='help-fifty'){if((st.question.options||[]).length<4)return[400,{error:'حذف الإجابتين يحتاج سؤالًا بأربع إجابات'}];if(st.help.fiftyQid===qid)return[400,{error:'استخدمت الحذف على هالسؤال'}];
  const left=await consumeInv(u.id,item.id);if(!left)return[400,{error:'ما عندك هالعنصر، اشتريه من المتجر'}];
  const wrong=st.question.options.map((_,i)=>i).filter(i=>i!==st.question.answer).sort(()=>Math.random()-.5).slice(0,2);
  st.help.fiftyQid=qid;st.help.removed=wrong;await saveRoom(r);return[200,{ok:true,removed:wrong,inventory:left}]}
 if(item.id==='help-time'){const left=await consumeInv(u.id,item.id);if(!left)return[400,{error:'ما عندك هالعنصر، اشتريه من المتجر'}];
  st.deadline+=5000;if(st.botAt)st.botAt+=5000;await saveRoom(r);return[200,{ok:true,inventory:left,deadline:st.deadline,message:'+5 ثوانٍ ⏳'}]}
 if(item.id==='help-second'){if(st.help.secondQid===qid)return[400,{error:'الفرصة الثانية مفعّلة أصلًا'}];
  const left=await consumeInv(u.id,item.id);if(!left)return[400,{error:'ما عندك هالعنصر، اشتريه من المتجر'}];
  st.help.secondQid=qid;await saveRoom(r);return[200,{ok:true,inventory:left,message:'فرصة ثانية مفعّلة'}]}
 if(item.id==='help-skip'){const left=await consumeInv(u.id,item.id);if(!left)return[400,{error:'ما عندك هالعنصر، اشتريه من المتجر'}];
  st.help={};
  if(st.mode==='know'){await knowNext(st)}
  else{st.answers[BOT_ID]=st.answers[BOT_ID]||{choice:st.question.answer,at:now()};reveal(st)}
  await saveRoom(r);return[200,{ok:true,inventory:left,message:'تخطيت السؤال'}]}
 return[400,{error:'استخدام غير معروف'}];
}

const api={
 async register(b){const{username,password,name,country}=b;if(!username||!password)return json(400,{error:'أدخل اسم المستخدم وكلمة السر'});
  if(await one('SELECT id FROM users WHERE username=?',username))return json(400,{error:'اسم المستخدم مستخدم'});
  const nick=validNickname(name);if(name&&!nick)return json(400,{error:'اختر اسمًا مستعارًا من حرفين إلى 24 حرفًا، بلا إيميل أو رقم هاتف'});const info=await run('INSERT INTO users(username,pass,name,country,created) VALUES(?,?,?,?,?)',username,await hash(password),nick||'لاعب',COUNTRIES[country]?country:'SY',now());
  const t=token();await run('INSERT INTO sessions VALUES(?,?)',t,info.meta.last_row_id);
  return json(200,{token:t,user:pubUser(await one('SELECT * FROM users WHERE id=?',info.meta.last_row_id))})},
 async login(b){const u=await one('SELECT * FROM users WHERE username=? AND pass=?',b.username,await hash(b.password||''));if(!u)return json(401,{error:'بيانات الدخول غير صحيحة'});
  const t=token();await run('INSERT INTO sessions VALUES(?,?)',t,u.id);return json(200,{token:t,user:pubUser(u)})},
 async me(b,u){return json(200,{user:pubUser(u),account:{nickname:displayName(u),nicknameIsDefault:displayName(u).startsWith('لاعب ')},owned:await owned(u.id),inventory:await getInv(u.id),items:ITEMS.filter(i=>i.excl!=='award').map(i=>({...i,price:priceFor(i,u.country)})),countries:Object.entries(COUNTRIES).map(([k,v])=>({code:k,name:v.name})),modes:MODES,card:await playerCardData(u),pendingChallenges:await pendingChallengeCount(u.id)})},
 async setcountry(b,u){if(COUNTRIES[b.country])await run('UPDATE users SET country=? WHERE id=?',b.country,u.id);return json(200,{ok:true})},
 async developer(b,u){if(b.code!=='BO-HASSAN-2026')return json(403,{error:'كود غير صحيح'});await run('UPDATE users SET dev=1 WHERE id=?',u.id);
  for(const i of ITEMS)if(i.type!=='pack'&&!CONSUMABLES.includes(i.id))await run('INSERT OR IGNORE INTO purchases VALUES(?,?)',u.id,i.id);for(const id of CONSUMABLES)await addInv(u.id,id,3);return json(200,{ok:true})},
 async buy(b,u){const item=ITEMS.find(i=>i.id===b.item);if(!item)return json(404,{error:'عنصر غير موجود'});if(item.excl==='award')return json(403,{error:'جائزة حصرية تُربح باللعب فقط، ما بتنشرى'});if(item.excl==='eur')return json(403,{error:'هذا العنصر حصري باليورو فقط'});
  const stars=item.starPrice||Math.round(item.eur*1000);
  const already=(await owned(u.id)).includes(item.id);
  if(already&&!CONSUMABLES.includes(item.id)&&item.type!=='pack')return json(400,{error:'عندك هالعنصر أصلًا'});
  if(!u.dev&&u.stars<stars)return json(400,{error:'نجومك لا تكفي'});
  if(!u.dev)await run('UPDATE users SET stars=stars-? WHERE id=?',stars,u.id);
  if(item.type==='pack')await run('UPDATE users SET stars=stars+? WHERE id=?',item.stars,u.id);
  else if(CONSUMABLES.includes(item.id))await addInv(u.id,item.id,1);
  else await run('INSERT OR IGNORE INTO purchases VALUES(?,?)',u.id,item.id);
  const nu=await one('SELECT * FROM users WHERE id=?',u.id);
  return json(200,{ok:true,stars:nu.stars,inventory:await getInv(u.id)})},
 async useitem(b,u){const[code,obj]=await useItemLogic(b,u);return json(code,obj)},
 async equip(b,u){const item=ITEMS.find(i=>i.id===b.item);if(!item||!['avatar','frame','title','namecolor','profilebg'].includes(item.type))return json(400,{error:'هذه الميزة مفعّلة تلقائيًا، ما بدها تجهيز'});
  if(!u.dev&&!(await owned(u.id)).includes(item.id)&&!(item.type==='avatar'&&item.id==='phoenix'))return json(403,{error:'لا تملك هذا العنصر'});
  await ensureFeatures();
  const col=item.type==='avatar'?'avatar':item.type==='frame'?'frame':item.type==='namecolor'?'name_color':item.type==='profilebg'?'profile_bg':'title';
  const val=item.type==='title'?item.name:item.type==='namecolor'?item.color:item.id;
  await run(`UPDATE users SET ${col}=? WHERE id=?`,val,u.id);return json(200,{ok:true})},
 async checkout(b,u){const item=ITEMS.find(i=>i.id===b.item);if(!item)return json(404,{error:'عنصر غير موجود'});if(item.excl==='award')return json(403,{error:'جائزة حصرية تُربح باللعب فقط، ما بتنشرى'});if(item.excl==='stars')return json(403,{error:'هذا العنصر حصري بالنجوم فقط'});
  const p=priceFor(item,u.country);
  await run('INSERT INTO orders(user_id,item,amount,currency,method,status,created) VALUES(?,?,?,?,?,?,?)',u.id,item.id,p.amount,p.currency,b.method||'card','pending_setup',now());
  return json(200,{ok:true,message:'الدفع الحقيقي سيُفعّل عند ربط حساب التاجر (PayPal/Stripe). لم يُخصم أي مبلغ.'})},
 async search(b,u){const rows=await all('SELECT * FROM users WHERE name LIKE ? AND id!=? LIMIT 20','%'+(b.q||'')+'%',u.id);return json(200,{users:rows.map(pubUser)})},
 async updatenickname(b,u){const nick=validNickname(b.nickname);if(!nick)return json(400,{error:'اختر اسمًا مستعارًا من حرفين إلى 24 حرفًا، بلا إيميل أو رقم هاتف'});const taken=await one('SELECT id FROM users WHERE lower(name)=lower(?) AND id!=?',nick,u.id);if(taken)return json(400,{error:'هذا الاسم المستعار مستخدم، جرّب اسمًا آخر'});await run('UPDATE users SET name=? WHERE id=?',nick,u.id);return json(200,{ok:true,user:pubUser(await one('SELECT * FROM users WHERE id=?',u.id))})},
 async changepassword(b,u,req){if(!b.current||await hash(b.current)!==u.pass)return json(400,{error:'كلمة السر الحالية غير صحيحة'});if(!b.next||String(b.next).length<6)return json(400,{error:'كلمة السر الجديدة 6 أحرف على الأقل'});await run('UPDATE users SET pass=? WHERE id=?',await hash(b.next),u.id);const t=((req&&req.headers.get('authorization'))||'').replace('Bearer ','');await run('DELETE FROM sessions WHERE user_id=? AND token!=?',u.id,t);return json(200,{ok:true})},
 async friend(b,u){if(b.action==='request')await run('INSERT OR IGNORE INTO friends VALUES(?,?,?)',u.id,b.id,'pending');
  else if(b.action==='accept')await run("UPDATE friends SET status='accepted' WHERE a=? AND b=?",b.id,u.id);
  else if(b.action==='reject'||b.action==='remove')await run('DELETE FROM friends WHERE (a=? AND b=?) OR (a=? AND b=?)',u.id,b.id,b.id,u.id);
  return json(200,{ok:true})},
 async friends(b,u){const rows=await all('SELECT * FROM friends WHERE a=? OR b=?',u.id,u.id);const out=[];
  for(const r of rows){const other=r.a===u.id?r.b:r.a;const ou=await one('SELECT * FROM users WHERE id=?',other);out.push({user:pubUser(ou),status:r.status,incoming:r.b===u.id&&r.status==='pending'})}
  return json(200,{friends:out})},
 async leaderboard(b,u){const rows=await all('SELECT * FROM users ORDER BY points DESC LIMIT 100');let users=rows.map(x=>({...pubUser(x),league:leagueOf(x.points)}));if(b.league)users=users.filter(x=>x.league.id===b.league);return json(200,{users:users.slice(0,20),leagues:LEAGUES,myLeague:leagueOf(u.points)})},
 async createroom(b,u){let code;do{code=String(Math.floor(1000+Math.random()*9000))}while(await getRoom(code));
  const st={host:u.id,players:[u.id],modes:['know','bell','tf'],phase:'lobby',scores:{[u.id]:0},kidsAge:'8-10',modeIndex:0,round:0,chat:[],signals:[],teamMode:false,teams:{[u.id]:0}};
  await run('INSERT INTO rooms VALUES(?,?,?,?)',code,u.id,JSON.stringify(st),now());return json(200,{code})},
 async solo(b,u){let code;do{code=String(Math.floor(1000+Math.random()*9000))}while(await getRoom(code));
  const difficulty=DIFFS[b.difficulty]?b.difficulty:'medium';
  let modes=(b.modes||[]).filter(m=>MODES.some(x=>x[0]===m));if(!modes.length)modes=['know','bell','tf'];
  modes=modes.filter(m=>m!=='golden');if((b.modes||[]).includes('golden'))modes.push('golden');
  const st={host:u.id,players:[u.id,BOT_ID],modes,phase:'lobby',scores:{[u.id]:0,[BOT_ID]:0},modeIndex:0,round:0,solo:true,difficulty,kidsAge:['5-7','8-10','11-12'].includes(b.kidsAge)?b.kidsAge:'8-10',chat:[],signals:[],teamMode:false,teams:{}};
  await run('INSERT INTO rooms VALUES(?,?,?,?)',code,u.id,JSON.stringify(st),now());return json(200,{code,difficulty})},
 async joinroom(b,u){const r=await getRoom(b.code);if(!r)return json(404,{error:'الغرفة غير موجودة'});
  if(r.state.type==='chess')return json(400,{error:'هذه غرفة شطرنج، ادخلها من قسم الشطرنج'});if(r.state.solo)return json(400,{error:'هذه غرفة فردية ضد الكمبيوتر'});
  if(!r.state.players.includes(u.id)){if(r.state.players.length>=4)return json(400,{error:'الغرفة ممتلئة (4 لاعبين)'});if(r.state.phase!=='lobby')return json(400,{error:'المباراة بدأت'});r.state.players.push(u.id);r.state.scores[u.id]=0;r.state.teams=r.state.teams||{};r.state.teams[u.id]=(r.state.players.length-1)%2;await saveRoom(r)}
  return json(200,{code:b.code})},
 async room(b,u){const r=await getRoom(b.code);if(!r)return json(404,{error:'الغرفة غير موجودة'});const before=JSON.stringify(r.state);await tick(r.state);if(JSON.stringify(r.state)!==before)await saveRoom(r);
  const st={...r.state};delete st.seen;st.signals=(st.signals||[]).filter(x=>x.to===u.id);st.teamScores=teamScores(r.state);if(st.question&&st.phase!=='reveal'){const q={...st.question};delete q.answer;delete q.good;delete q.correct;delete q.key;st.question=q}
  return json(200,{code:r.code,state:st,players:await playersOf(r.state),serverNow:now()})},
 async setmodes(b,u){const r=await getRoom(b.code);if(!r||r.state.host!==u.id)return json(403,{error:'المضيف فقط'});
  let modes=(b.modes||[]).filter(m=>MODES.some(x=>x[0]===m));if(!modes.length)modes=['know'];
  modes=modes.filter(m=>m!=='golden');if((b.modes||[]).includes('golden'))modes.push('golden');
  r.state.modes=modes;if(['5-7','8-10','11-12'].includes(b.kidsAge))r.state.kidsAge=b.kidsAge;await saveRoom(r);return json(200,{ok:true})},
 async start(b,u){const r=await getRoom(b.code);if(!r||r.state.host!==u.id)return json(403,{error:'المضيف فقط'});
  if(r.state.players.length<2)return json(400,{error:'تحتاج لاعبين على الأقل'});if(r.state.teamMode&&(r.state.players.length!==4||[0,1].some(t=>r.state.players.filter(id=>r.state.teams?.[id]===t).length!==2)))return json(400,{error:'فرق 2 ضد 2 تحتاج 4 لاعبين، لاعبين بكل فريق'});
  await startRoomState(r);return json(200,{ok:true})},
 async answer(b,u){const r=await getRoom(b.code);if(!r)return json(404,{error:'الغرفة غير موجودة'});const st=r.state;await tick(st);
  if(st.phase==='question'&&st.mode==='know'){
    if(st.knowTurn!==u.id){await saveRoom(r);return json(400,{error:'مو دورك، انتظر سؤالك'})}
    if(st.solo&&b.choice!==st.question.answer&&st.help&&st.help.secondQid===(st.qid||0)){st.help.secondQid=null;st.deadline=Math.max(st.deadline,now()+5000);await saveRoom(r);return json(200,{ok:true,retry:true})}
    const flash=knowJudge(st,b.choice);await saveRoom(r);return json(200,{ok:true,flash})}
  else if(st.phase==='pickcat'){st.catPicks[u.id]=b.choice}
  else if(st.phase==='question'){
    if(st.solo&&st.mode!=='auction'&&st.mode!=='order'&&b.choice!==st.question.answer&&st.help&&st.help.secondQid===(st.qid||0)){st.help.secondQid=null;await saveRoom(r);return json(200,{ok:true,retry:true})}
    if(st.mode==='bell'){if(st.buzz&&st.buzz!==u.id)return json(400,{error:'سبقك لاعب آخر'});st.buzz=u.id;st.answers[u.id]={choice:b.choice,at:now()};reveal(st)}
    else if(st.mode==='order'){st.answers[u.id]=b.choice}
    else if(st.mode==='tf'){st.answers[u.id]={choice:b.choice,at:now()};if(st.solo&&!st.answers[BOT_ID])st.answers[BOT_ID]={choice:botChoice(st),at:now()};if(st.players.every(id=>st.answers[id]))reveal(st)}
    else if(st.mode!=='auction'){st.answers[u.id]={choice:b.choice,at:now()}}
  }
  await tick(st);await saveRoom(r);return json(200,{ok:true})},
 async buzz(b,u){const r=await getRoom(b.code);if(!r)return json(404,{error:'الغرفة غير موجودة'});const st=r.state;await tick(st);
  if(st.phase==='question'&&st.mode==='bell'&&!st.buzz){st.buzz=u.id;st.deadline=Math.min(st.deadline,now()+10000)}await saveRoom(r);return json(200,{ok:true,buzz:st.buzz})},
 async bid(b,u){const r=await getRoom(b.code);if(!r)return json(404,{error:'الغرفة غير موجودة'});const st=r.state;await tick(st);
  if(st.phase==='question'&&st.mode==='auction'&&!st.auctionPicking){
    if(b.pass){st.passed[u.id]=true;if(st.players.every(id=>st.passed[id]||id===st.bidder)&&st.bidder){st.auctionPicking=true;st.deadline=now()+30000;scheduleBot(st)}else if(st.players.every(id=>st.passed[id]))reveal(st)}
    else if(!st.passed[u.id]&&st.bidder!==u.id&&b.amount>st.currentBid&&b.amount<=Math.min(10,(st.question.options||[]).length||10)){st.currentBid=b.amount;st.bidder=u.id;st.deadline=now()+12000;if(st.solo)st.botAt=now()+randIn(diffOf(st).delay)}
  }await saveRoom(r);return json(200,{ok:true,currentBid:st.currentBid,bidder:st.bidder,passed:st.passed,auctionPicking:st.auctionPicking,deadline:st.deadline,serverNow:now()})},
 async picks(b,u){const r=await getRoom(b.code);if(!r)return json(404,{error:'الغرفة غير موجودة'});const st=r.state;await tick(st);
  if(st.mode==='auction'&&st.bidder===u.id){st.picks=b.picks||[];if(b.done)reveal(st)}await saveRoom(r);return json(200,{ok:true})},


 async playercard(b,u){return json(200,{card:await playerCardData(u)})},
 async dailyquestion(b,u){const day=dayKey();const q=await questionOfDay(day);const done=await claimed(u.id,'qod:'+day);return json(200,{day,done,reward:q.reward,question:done?null:{q:q.q,options:q.options,cat:q.cat,visual:q.visual||null}})},
 async dailyquestionanswer(b,u){const day=dayKey();const q=await questionOfDay(day);if(!(await claim(u.id,'qod:'+day)))return json(400,{error:'جاوبت سؤال اليوم أصلًا، رجع بكرا'});const correct=b.choice===q.answer;const delta={statDelta:{}};recordAnswerDelta(delta,u.id,q.cat,correct);await applyAnswerDelta(u.id,delta.statDelta[u.id]);let reward=0;if(correct){reward=q.reward;await run('UPDATE users SET stars=stars+?,points=points+40 WHERE id=?',reward,u.id);await recordWeekly(u.id,40,false);await checkAwards(u.id)}return json(200,{ok:true,correct,answer:q.answer,correctText:q.options[q.answer],reward,card:await playerCardData(u)})},
 async challengefriend(b,u){await ensureFeatures();const fid=Number(b.id);if(!fid||fid===u.id)return json(400,{error:'اختر رفيقك'});const fr=await one("SELECT * FROM friends WHERE status='accepted' AND ((a=? AND b=?) OR (a=? AND b=?))",u.id,fid,fid,u.id);if(!fr)return json(403,{error:'التحدي للأصدقاء المقبولين بس، ضيفه صديق أولًا'});const existing=await one("SELECT * FROM challenges WHERE from_id=? AND to_id=? AND status='pending' ORDER BY id DESC",u.id,fid);if(existing)return json(200,{ok:true,code:existing.room_code,already:true});let code;do{code=String(Math.floor(1000+Math.random()*9000))}while(await getRoom(code));const st={host:u.id,players:[u.id],modes:['know','bell','tf'],phase:'lobby',scores:{[u.id]:0},kidsAge:'8-10',modeIndex:0,round:0,chat:[],signals:[],teamMode:false,teams:{[u.id]:0},challengeTo:fid};await run('INSERT INTO rooms VALUES(?,?,?,?)',code,u.id,JSON.stringify(st),now());const info=await run('INSERT INTO challenges(from_id,to_id,room_code,status,created) VALUES(?,?,?,?,?)',u.id,fid,code,'pending',now());return json(200,{ok:true,code,id:info.meta.last_row_id})},
 async challenges(b,u){await ensureFeatures();const rows=await all('SELECT * FROM challenges WHERE to_id=? OR from_id=? ORDER BY id DESC LIMIT 30',u.id,u.id);const out=[];for(const r of rows){const otherId=r.from_id===u.id?r.to_id:r.from_id;const ou=await one('SELECT * FROM users WHERE id=?',otherId);out.push({id:r.id,code:r.room_code,status:r.status,incoming:r.to_id===u.id,created:r.created,user:ou?pubUser(ou):null})}return json(200,{challenges:out,pending:out.filter(x=>x.incoming&&x.status==='pending').length})},
 async respondchallenge(b,u){await ensureFeatures();const r=await one('SELECT * FROM challenges WHERE id=? AND to_id=?',Number(b.id),u.id);if(!r)return json(404,{error:'التحدي غير موجود'});if(r.status!=='pending')return json(400,{error:'انتهى هالتحدي'});if(!b.accept){await run("UPDATE challenges SET status='declined' WHERE id=?",r.id);return json(200,{ok:true,declined:true})}const room=await getRoom(r.room_code);if(!room)return json(404,{error:'الغرفة غير موجودة'});if(room.state.phase!=='lobby')return json(400,{error:'المباراة بدأت'});if(!room.state.players.includes(u.id)){if(room.state.players.length>=4)return json(400,{error:'الغرفة ممتلئة'});room.state.players.push(u.id);room.state.scores[u.id]=0;room.state.teams=room.state.teams||{};room.state.teams[u.id]=(room.state.players.length-1)%2;await saveRoom(room)}await run("UPDATE challenges SET status='accepted' WHERE id=?",r.id);return json(200,{ok:true,code:r.room_code})},
 async quickroom(b,u){const rows=await all('SELECT * FROM rooms ORDER BY created DESC LIMIT 100');for(const row of rows){let st;try{st=JSON.parse(row.state)}catch{continue}if(!st.quick||st.solo||st.type==='chess'||st.phase!=='lobby'||st.players.length!==1||st.players.includes(u.id)||now()-(st.quickAt||row.created)>10*60*1000)continue;const r={code:row.code,host:row.host,state:st};st.players.push(u.id);st.scores[u.id]=0;st.teams=st.teams||{};st.teams[u.id]=1;await startRoomState(r);return json(200,{code:row.code,matched:true,started:true})}let code;do{code=String(Math.floor(1000+Math.random()*9000))}while(await getRoom(code));const st={host:u.id,players:[u.id],modes:['know','bell','tf'],phase:'lobby',scores:{[u.id]:0},kidsAge:'8-10',modeIndex:0,round:0,chat:[],signals:[],teamMode:false,teams:{[u.id]:0},quick:true,quickAt:now()};await run('INSERT INTO rooms VALUES(?,?,?,?)',code,u.id,JSON.stringify(st),now());return json(200,{code,matched:false,waiting:true})},
 async hub(b,u){return json(200,await hubData(u))},
 async awards(b,u){return json(200,await awardsData(u))},
 async claimlogin(b,u){const day=dayKey();if(!(await claim(u.id,'login:'+day)))return json(400,{error:'استلمت جائزة اليوم'});
  const prev=await kvGet(u.id,'loginStreak')||{count:0,last:''};const yest=dayKey(now()-86400000);
  const count=prev.last===yest?(prev.count||0)+1:1;await kvSet(u.id,'loginStreak',{count,last:day});
  const reward=30+Math.min(6,count-1)*10;await run('UPDATE users SET stars=stars+? WHERE id=?',reward,u.id);
  return json(200,{ok:true,reward,streak:count,hub:await hubData({...u,stars:u.stars+reward})})},
 async spinwheel(b,u){const day=dayKey();let extra=false;
  if(!(await claim(u.id,'wheel:'+day))){if(!(await consumeInv(u.id,'wheel-extra')))return json(400,{error:'دوّرت العجلة اليوم، أو اشتري لفة إضافية بالنجوم من المتجر'});extra=true}
  const prizes=[20,50,30,100,40,200,60,500];const idx=Math.floor(Math.random()*prizes.length);const reward=prizes[idx];
  await run('UPDATE users SET stars=stars+? WHERE id=?',reward,u.id);return json(200,{ok:true,reward,index:idx,prizes,extra,stars:u.stars+reward,inventory:await getInv(u.id)})},
 async daily(b,u){await ensureFeatures();const day=dayKey();
  const done=await one('SELECT * FROM daily_results WHERE user_id=? AND day=?',u.id,day);
  let sess=await kvGet(u.id,'daily:'+day);
  const retrying=done&&(!sess||sess.idx<sess.qs.length)&&(await kvGet(u.id,'dailyPrev:'+day))!==null&&sess!==undefined&&(!sess||sess.prevScore!==undefined);
  if(done&&!retrying)return json(200,{done:true,score:done.score,correct:done.correct,total:done.total,standings:await dailyStandings(day)});
  if(!sess){const seen=new Set();const qs=[];
   for(let i=0;i<5;i++){const mode=i===4?'flags':i===3?'picture':'know';let q=Q.newQuestion(mode,null,seen,'medium');let guard=0;
    while((q.exhausted||seen.has(q.key))&&guard++<20)q=Q.newQuestion('know',null,seen,'medium');
    seen.add(q.key);qs.push({q:q.q,options:q.options,answer:q.answer,cat:q.cat,visual:q.visual||null})}
   sess={qs,idx:0,correct:0,score:0,prevScore:await kvGet(u.id,'dailyPrev:'+day)||0};await kvSet(u.id,'daily:'+day,sess)}
  const cur=sess.qs[sess.idx];
  return json(200,{done:false,idx:sess.idx,total:sess.qs.length,correct:sess.correct,score:sess.score,removed:sess.removed||null,secondArmed:!!sess.secondArmed,question:cur?{q:cur.q,options:cur.options,cat:cur.cat,visual:cur.visual||null}:null})},
 async dailyanswer(b,u){const day=dayKey();let sess=await kvGet(u.id,'daily:'+day);
  if(!sess||sess.idx>=sess.qs.length)return json(400,{error:'لا تحدي جارٍ'});
  const cur=sess.qs[sess.idx];const correct=b.choice===cur.answer;
  if(!correct&&sess.secondArmed){sess.secondArmed=false;await kvSet(u.id,'daily:'+day,sess);
   return json(200,{ok:true,correct:false,retry:true,answer:null,idx:sess.idx,total:sess.qs.length,score:sess.score,finished:false,removed:sess.removed||null,question:{q:cur.q,options:cur.options,cat:cur.cat,visual:cur.visual||null}})}
  sess.statDelta=sess.statDelta||{};recordAnswerDelta(sess,u.id,cur.cat||'التحدي اليومي',correct);if(correct){sess.correct++;sess.score+=20}sess.idx++;sess.removed=null;sess.fiftyIdx=null;sess.secondArmed=false;await kvSet(u.id,'daily:'+day,sess);
  let finished=false,reward=0;
  if(sess.idx>=sess.qs.length){finished=true;reward=await dailyFinish(u,sess,day)}
  return json(200,{ok:true,correct,answer:cur.answer,correctText:cur.options[cur.answer],idx:sess.idx,total:sess.qs.length,score:sess.score,finished,reward,
   question:!finished?{q:sess.qs[sess.idx].q,options:sess.qs[sess.idx].options,cat:sess.qs[sess.idx].cat,visual:sess.qs[sess.idx].visual||null}:null,
   standings:finished?await dailyStandings(day):undefined})},
 async tournament(b,u){const week=weekKey();const prev=weekKey(now()-7*86400000);
  return json(200,{week,standings:await weeklyRows(week),previousWinners:(await weeklyRows(prev)).slice(0,3),hub:await hubData(u)})},
 async chat(b,u){const r=await getRoom(b.code);if(!r)return json(404,{error:'الغرفة غير موجودة'});const st=r.state;
  if(!st.players.includes(u.id))return json(403,{error:'مو بالغرفة'});
  const text=cleanChat(b.text);if(!text)return json(400,{error:'رسالة فارغة'});
  st.chat=st.chat||[];const last=[...st.chat].reverse().find(m=>m.from===u.id);
  if(last&&now()-last.at<700)return json(429,{error:'على مهلك شوي'});
  st.chat.push({id:now()+'-'+u.id,from:u.id,name:displayName(u),color:u.name_color||'',text,at:now()});st.chat=st.chat.slice(-60);
  await saveRoom(r);return json(200,{ok:true,chat:st.chat})},
 async signal(b,u){const r=await getRoom(b.code);if(!r)return json(404,{error:'الغرفة غير موجودة'});const st=r.state;
  if(!st.players.includes(u.id)||!st.players.includes(b.to))return json(403,{error:'مو بالغرفة'});
  const data=JSON.stringify(b.data||{});if(data.length>20000)return json(400,{error:'إشارة كبيرة'});
  st.signals=(st.signals||[]).filter(s=>now()-s.at<60000);
  st.signals.push({id:now()+'-'+Math.random().toString(36).slice(2,8),from:u.id,to:b.to,type:String(b.type||'').slice(0,20),data:b.data,at:now()});
  st.signals=st.signals.slice(-120);await saveRoom(r);return json(200,{ok:true})},
 async signalack(b,u){const r=await getRoom(b.code);if(!r)return json(404,{error:'الغرفة غير موجودة'});
  const ids=new Set(b.ids||[]);r.state.signals=(r.state.signals||[]).filter(s=>!(s.to===u.id&&ids.has(s.id)));
  await saveRoom(r);return json(200,{ok:true})},
 async setteam(b,u){const r=await getRoom(b.code);if(!r||r.state.host!==u.id)return json(403,{error:'المضيف فقط'});const st=r.state;
  if(st.phase!=='lobby')return json(400,{error:'قبل بدء المباراة فقط'});
  if(b.toggle){st.teamMode=!st.teamMode;st.teams={};st.players.forEach((id,i)=>st.teams[id]=i%2)}
  else if(st.teamMode&&st.players.includes(b.player)){st.teams=st.teams||{};st.teams[b.player]=st.teams[b.player]===0?1:0}
  await saveRoom(r);return json(200,{ok:true,teamMode:!!st.teamMode,teams:st.teams||{}})},

 async turncredentials(b,u){const keyId=ENV&&ENV.CF_TURN_KEY_ID,apiToken=ENV&&ENV.CF_TURN_API_TOKEN;
  const stun=[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun.cloudflare.com:3478'}];
  if(!keyId||!apiToken)return json(200,{configured:false,iceServers:stun,note:'CF_TURN_KEY_ID / CF_TURN_API_TOKEN غير مضبوطين على السيرفر'});
  try{const r=await fetch('https://rtc.live.cloudflare.com/v1/turn/keys/'+keyId+'/credentials/generate-ice-servers',
   {method:'POST',headers:{Authorization:'Bearer '+apiToken,'Content-Type':'application/json'},body:JSON.stringify({ttl:86400})});
   if(!r.ok)return json(200,{configured:false,iceServers:stun,note:'Cloudflare TURN رفض الطلب: '+r.status});
   const j=await r.json();let servers=Array.isArray(j.iceServers)?j.iceServers:[j.iceServers];
   servers=servers.map(x=>({...x,urls:(Array.isArray(x.urls)?x.urls:[x.urls]).filter(url=>!/:53(\?|$)/.test(url))})).filter(x=>x.urls.length);
   return json(200,{configured:true,iceServers:servers.length?servers:stun})}catch(e){return json(200,{configured:false,iceServers:stun,note:'تعذر الوصول لCloudflare TURN'})}},
 async chesscreate(b,u){let code;do{code=String(Math.floor(1000+Math.random()*9000))}while(await getRoom(code));
  const st={type:'chess',host:u.id,white:u.id,black:null,fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',moves:[],lastMove:null,status:null,names:{w:displayName(u),b:'بانتظار رفيقك…'}};
  await run('INSERT INTO rooms VALUES(?,?,?,?)',code,u.id,JSON.stringify(st),now());return json(200,{code})},
 async chessjoin(b,u){const r=await getRoom(b.code);if(!r||r.state.type!=='chess')return json(404,{error:'غرفة الشطرنج غير موجودة'});const st=r.state;
  if(st.white===u.id)return json(200,{code:b.code,color:'w',fen:st.fen,moves:st.moves,lastMove:st.lastMove,names:st.names,status:st.status});
  if(st.black===u.id)return json(200,{code:b.code,color:'b',fen:st.fen,moves:st.moves,lastMove:st.lastMove,names:st.names,status:st.status});
  if(st.black)return json(400,{error:'غرفة الشطرنج ممتلئة (لاعبان)'});
  st.black=u.id;st.names.b=displayName(u);await saveRoom(r);
  return json(200,{code:b.code,color:'b',fen:st.fen,moves:st.moves,lastMove:st.lastMove,names:st.names,status:st.status})},
 async chessstate(b,u){const r=await getRoom(b.code);if(!r||r.state.type!=='chess')return json(404,{error:'غرفة الشطرنج غير موجودة'});const st=r.state;
  if(st.white!==u.id&&st.black!==u.id)return json(403,{error:'مو بهالغرفة'});
  return json(200,{fen:st.fen,moves:st.moves,lastMove:st.lastMove,names:st.names,status:st.status,waiting:!st.black})},
 async chessmove(b,u){const r=await getRoom(b.code);if(!r||r.state.type!=='chess')return json(404,{error:'غرفة الشطرنج غير موجودة'});const st=r.state;
  const color=st.white===u.id?'w':st.black===u.id?'b':null;if(!color)return json(403,{error:'مو بهالغرفة'});
  if(!st.black)return json(400,{error:'بانتظار انضمام رفيقك'});
  if(st.status&&st.status.over)return json(400,{error:'المباراة انتهت'});
  const curTurn=(st.fen.split(' ')[1]||'w'),newTurn=String(b.fen||'').split(' ')[1];
  if(curTurn!==color)return json(400,{error:'مو دورك'});
  if(newTurn!==(color==='w'?'b':'w')||String(b.fen).length>120)return json(400,{error:'نقلة غير صالحة'});
  st.fen=b.fen;st.moves.push(String(b.move||'').slice(0,40));st.lastMove={from:b.from,to:b.to};
  st.status=b.status&&b.status.over?{over:true,mate:!!b.status.mate,draw:!!b.status.draw,winner:b.status.winner||null,reason:String(b.status.reason||'').slice(0,80)}:null;
  await saveRoom(r);return json(200,{ok:true,names:st.names,status:st.status})},
 async chessresign(b,u){const r=await getRoom(b.code);if(!r||r.state.type!=='chess')return json(404,{error:'غرفة الشطرنج غير موجودة'});const st=r.state;
  const color=st.white===u.id?'w':st.black===u.id?'b':null;if(!color)return json(403,{error:'مو بهالغرفة'});
  if(!(st.status&&st.status.over)){st.status={over:true,mate:true,winner:color==='w'?'b':'w'};await saveRoom(r)}
  return json(200,{ok:true,status:st.status})},
 async chessrematch(b,u){const r=await getRoom(b.code);if(!r||r.state.type!=='chess')return json(404,{error:'غرفة الشطرنج غير موجودة'});const st=r.state;
  if(st.white!==u.id&&st.black!==u.id)return json(403,{error:'مو بهالغرفة'});
  if(!(st.status&&st.status.over)&&st.host!==u.id)return json(400,{error:'المباراة لسا شغالة، المضيف بس بيقدر يبدأ من جديد'});
  st.fen='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';st.moves=[];st.lastMove=null;st.status=null;await saveRoom(r);return json(200,{ok:true})},
 async leave(b,u){const r=await getRoom(b.code);if(r){if(r.state.solo)r.state.phase='finished';r.state.players=r.state.players.filter(id=>id!==u.id);await saveRoom(r)}return json(200,{ok:true})},
};
export default{
 async fetch(req,env){
  DB=env.DB;ENV=env;
  const url=new URL(req.url);
  if(!url.pathname.startsWith('/api/'))return env.ASSETS.fetch(req);
  const name=url.pathname.slice(5);const fn=api[name];
  if(!fn)return json(404,{error:'غير موجود'});
  let b={};
  if(req.method==='POST'){try{b=await req.json()}catch{b={}}}else b=Object.fromEntries(url.searchParams);
  try{
    if(name==='register'||name==='login')return await fn(b);
    const u=await auth(req);if(!u)return json(401,{error:'سجّل دخولك أولًا'});
    return await fn(b,u,req);
  }catch(e){console.error(e);return json(500,{error:'خطأ في الخادم'})}
 }
};
