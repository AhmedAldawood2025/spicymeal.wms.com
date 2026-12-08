/* SpicyMeal ERP — how-to guides for the screens of this role (generated: do not edit by hand; English and Arabic).
   H(screen, roles, { title, what, steps: [[English, Arabic, element to point at]], tips: [[English, Arabic]] }) */
H("_intro", "TECHNICIAN", {
  title: ["Technician — how your day works","الفني — كيف يسير يومك"],
  what: ["You see the jobs given to you, do the work, and report it as done.","ترى الأعمال المسندة إليك، وتنفذها، ثم تسجلها كمنجزة."],
  steps: [
    ["The first time you sign in, choose your own password.","عند دخولك أول مرة، اختر كلمة المرور الخاصة بك."],
    ["Open **My Jobs**: finish what is **In progress** first, then look at **To do**.","افتح **أعمالي**: أنهِ ما هو **قيد التنفيذ** أولًا، ثم انظر إلى **للتنفيذ**."],
    ["Open a job and read the problem, the place and the notes.","افتح العمل واقرأ المشكلة والمكان والملاحظات."],
    ["Tap **Start work** when you begin.","اضغط **بدء العمل** عندما تبدأ."],
    ["Add a note if you need parts or something is stopping you.","أضف ملاحظة إذا احتجت قطع غيار أو كان هناك ما يعيقك."],
    ["When you finish, tap **Mark as done** and write what you did.","عند الانتهاء اضغط **تحديد كمنجز** واكتب ما قمت به."],
    ["A job the supervisor sends back returns to **In progress**, with the reason in its notes.","العمل الذي يرجعه المشرف يعود إلى **قيد التنفيذ**، ويكون السبب في ملاحظاته."]
  ],
  tips: [],
});
H("maintenance/:id", "TECHNICIAN", {
  title: ["Maintenance job","عمل الصيانة"],
  what: ["One job given to you: where it is, what is wrong, and the buttons to start and finish it.","عمل واحد مسند إليك: مكانه، وما هو العطل، وأزرار بدئه وإنهائه."],
  steps: [
    ["Read the problem, **Where**, **Due** and **Details** before you go.","اقرأ المشكلة و**أين** و**الاستحقاق** و**التفاصيل** قبل أن تذهب."],
    ["Tap **Start work** when you begin; the job moves to In progress.","اضغط **بدء العمل** عندما تبدأ، فينتقل العمل إلى قيد التنفيذ.","[data-a=\"start\"]"],
    ["Use **Add a note or update** and **Add note** for news, for example parts you are waiting for.","استخدم **أضف ملاحظة أو تحديثًا** ثم **إضافة ملاحظة** لأي مستجدات، مثل قطع غيار تنتظرها.","#nf"],
    ["When finished, tap **Mark as done**, write **What was done?** and confirm with **Mark as done**.","عند الانتهاء اضغط **تحديد كمنجز**، واكتب **ما الذي تم؟** ثم أكّد بالضغط على **تحديد كمنجز**.","[data-a=\"finish\"]"],
    ["The supervisor then checks the work. If it is sent back, it returns to In progress and the reason is in **Notes**.","بعدها يدقق المشرف العمل. وإذا أرجعه يعود إلى قيد التنفيذ ويكون السبب في **ملاحظات**."]
  ],
  tips: [
    ["You only see jobs assigned to you. To open a new job, ask the maintenance supervisor.","ترى فقط الأعمال المسندة إليك. لفتح عمل جديد اطلب ذلك من مشرف الصيانة."]
  ],
});
H("home", "TECHNICIAN", {
  title: ["My Jobs","أعمالي"],
  what: ["All the jobs given to you, grouped by where they stand.","كل الأعمال المسندة إليك، مرتبة حسب حالتها."],
  steps: [
    ["**In progress** lists jobs you have started; finish these first.","يعرض **قيد التنفيذ** الأعمال التي بدأتها، فأنهِها أولًا."],
    ["**To do** lists jobs assigned to you that are not started yet.","يعرض **للتنفيذ** الأعمال المسندة إليك التي لم تبدأ بعد."],
    ["**Done — waiting for the supervisor** lists jobs you finished that the supervisor still has to check.","يعرض **منجز — بانتظار المشرف** الأعمال التي أنهيتها وما زال على المشرف تدقيقها."],
    ["Each card shows the place, the vehicle or equipment, the priority and the due date; late jobs say overdue in red.","تعرض كل بطاقة المكان والمركبة أو المعدة والأولوية وتاريخ الاستحقاق، والأعمال المتأخرة مكتوب عليها متأخر بالأحمر."],
    ["Tap a card to open the job and start or finish it.","اضغط على البطاقة لفتح العمل وبدئه أو إنهائه."]
  ],
  tips: [
    ["The most urgent jobs are at the top of each group.","الأعمال الأكثر استعجالًا تظهر في أعلى كل مجموعة."],
    ["Once the supervisor closes a job, it leaves this page.","عندما يغلق المشرف العمل يختفي من هذه الصفحة."]
  ],
});
H("help", "*", {
  title: ["User manual","دليل الاستخدام"],
  what: ["The full guide for your role: every screen you can open, with its steps. It is the same text you see when you press **Help** on a screen.","الدليل الكامل لدورك: كل شاشة يمكنك فتحها مع خطواتها. هو نفس النص الذي تراه عند الضغط على **المساعدة** في أي شاشة."],
  steps: [
    ["Read the first box at the top: it shows the usual order of your work.","اقرأ المربع الأول في الأعلى: يوضّح الترتيب المعتاد لعملك.",".help-intro"],
    ["Type a word in the search box — for example \"receive\" or \"password\" — to find the screens that talk about it.","اكتب كلمة في مربع البحث — مثل «استلام» أو «كلمة المرور» — لتظهر الشاشات التي تتحدث عنها.","#hm-q"],
    ["Tap a screen's name to open its steps, and **Open this screen** to go there.","اضغط على اسم الشاشة لعرض خطواتها، ثم **فتح هذه الشاشة** للانتقال إليها.","#hm-list"],
    ["Tap **Print** to print the whole manual for training or for the wall.","اضغط **طباعة** لطباعة الدليل كاملًا للتدريب أو للتعليق على الحائط.","#hm-print"]
  ],
  tips: [
    ["On any screen, the **?** button at the top (or the ? key on a keyboard) opens the guide for that screen.","في أي شاشة، زر **؟** في الأعلى (أو مفتاح ? في لوحة المفاتيح) يفتح دليل تلك الشاشة."],
    ["Still stuck? **Ask someone about this screen** in the guide sends a request with a link to the screen.","ما زلت بحاجة لمساعدة؟ زر **اسأل أحد الزملاء عن هذه الشاشة** يرسل طلبًا مع رابط الشاشة."]
  ],
});
