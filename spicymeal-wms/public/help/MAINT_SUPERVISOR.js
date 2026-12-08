/* SpicyMeal ERP — how-to guides for the screens of this role (generated: do not edit by hand; English and Arabic).
   H(screen, roles, { title, what, steps: [[English, Arabic, element to point at]], tips: [[English, Arabic]] }) */
H("_intro", "MAINT_SUPERVISOR", {
  title: ["Maintenance supervisor — how your day works","مشرف الصيانة — كيف يسير يومك"],
  what: ["You receive problem reports, assign them, check the work, and keep licenses and costs in order.","تستقبل بلاغات الأعطال وتسندها، وتدقق العمل، وتتابع التراخيص والتكاليف."],
  steps: [
    ["Each morning open **Home** and check the tiles: new, urgent, overdue and done jobs.","كل صباح افتح **الرئيسية** وراجع المربعات: الأعمال الجديدة والعاجلة والمتأخرة والمنجزة."],
    ["Open each new request and assign a technician or contractor and a due date, or **Reject** it with a reason.","افتح كل طلب جديد وأسنده إلى فني أو مقاول مع تاريخ استحقاق، أو اضغط **رفض** مع ذكر السبب."],
    ["Follow the work on **Jobs** and add notes where needed.","تابع سير العمل في **الأعمال** وأضف ملاحظات عند الحاجة."],
    ["When a job is done, check it, then **Check & close** or **Send back**.","عندما يُنجز عمل دقّقه، ثم اضغط **التدقيق والإغلاق** أو **إرجاع**."],
    ["Enter the cost (and the invoice number for contractors) so accounts can pay the bill.","أدخل التكلفة (ورقم الفاتورة للمقاولين) حتى تتمكن الحسابات من دفع الفاتورة."],
    ["Each week check **Licenses & Documents** and start renewal jobs for anything expiring.","كل أسبوع راجع **التراخيص والوثائق** وابدأ أعمال التجديد لكل ما يقترب انتهاؤه."],
    ["Keep **Schedules**, **Vehicles & Equipment** and **Technicians** up to date; review **Costs** each month.","حافظ على تحديث **الجداول** و**المركبات والمعدات** و**الفنيون**، وراجع **التكاليف** كل شهر."]
  ],
  tips: [],
});
H("maintenance/new", "MAINT_SUPERVISOR", {
  title: ["New maintenance job","عمل صيانة جديد"],
  what: ["Open a job yourself: a request for any place, or a mandatory job such as an inspection.","افتح عملًا بنفسك: طلبًا لأي مكان، أو عملًا إلزاميًا مثل الفحص."],
  steps: [
    ["Pick the type under **What kind of problem?**, then write a **Short description** and any details.","اختر النوع من **ما نوع المشكلة؟** ثم اكتب **وصف مختصر** وأي تفاصيل.",".cat-grid"],
    ["Set the **Priority** and, if the job is about one, the vehicle or equipment.","حدّد **الأولوية**، والمركبة أو المعدة إن كان العمل يخصها.","[name=\"priority\"]"],
    ["Choose the **Type**: **Request** or **Mandatory (supervisor)**.","اختر **النوع**: **الطلب** أو **إلزامي (المشرف)**.","[name=\"kind\"]"],
    ["Choose **Where** the work is; for a branch, also pick the **Branch**.","اختر **أين** يكون العمل، وإن كان في فرع فاختر **الفرع** أيضًا.","[name=\"location_type\"]"],
    ["If you know who will do it, pick a **Technician** or type an **Outside contractor**, and set a **Due date**.","إن كنت تعرف من سينفذه فاختر **الفني** أو اكتب اسم **مقاول خارجي**، وحدّد **تاريخ الاستحقاق**.","[name=\"tech_id\"]"],
    ["Tap **Create job**. With a technician or contractor it starts as Assigned, otherwise as New.","اضغط **إنشاء عمل**. إذا أسندته إلى فني أو مقاول يبدأ بحالة مُسند، وإلا بحالة جديد.",".actionbar button"]
  ],
  tips: [
    ["A contractor name that is not in the list yet is added as a new contractor; accounts keep its bank details under **Company & Suppliers**.","اسم المقاول غير الموجود في القائمة يُضاف كمقاول جديد، وتحتفظ الحسابات ببياناته البنكية في **الشركة والموردون**."]
  ],
});
H("maintenance/:id", "MAINT_SUPERVISOR", {
  title: ["Maintenance job","عمل الصيانة"],
  what: ["Plan, follow and close one job, and record what it cost.","خطّط لعمل واحد وتابعه وأغلقه، وسجّل تكلفته."],
  steps: [
    ["In **Assign & plan** choose a **Technician** or contractor (or type a new one), the **Due date**, **Priority** and **Category**, then tap **Save**.","في **الإسناد والتخطيط** اختر **الفني** أو المقاول (أو اكتب مقاولًا جديدًا)، و**تاريخ الاستحقاق** و**الأولوية** و**الفئة**، ثم اضغط **حفظ**.","#ef"],
    ["Use **Start work** and **Mark as done** to record the work yourself.","استخدم **بدء العمل** و**تحديد كمنجز** لتسجيل العمل بنفسك.","[data-a=\"finish\"]"],
    ["When the job is Done, check it and tap **Check & close** (for a renewal job, enter the new expiry date), or **Send back** with what still needs doing.","عندما يصبح العمل منجزًا دقّقه واضغط **التدقيق والإغلاق** (وفي عمل التجديد أدخل تاريخ الانتهاء الجديد)، أو **إرجاع** مع ذكر ما بقي.","[data-a=\"close\"]"],
    ["**Reject** a New or Assigned job (the requester sees the reason), or **Cancel** a job that is no longer needed.","اضغط **رفض** لعمل جديد أو مُسند (يرى مقدم الطلب السبب)، أو **إلغاء** لعمل لم يعد مطلوبًا.","[data-a=\"reject\"]"],
    ["In **Cost** enter the cost excl. VAT and, for a contractor, the **Contractor invoice no.**, then tap **Save cost**.","في **التكلفة** أدخل التكلفة بدون الضريبة، و**رقم فاتورة المقاول** إن كان هناك مقاول، ثم اضغط **حفظ التكلفة**.","#cf"],
    ["Add updates with **Add note**; every change is listed under **History**.","أضف التحديثات عبر **إضافة ملاحظة**، وكل تغيير يظهر في **السجل**.","#nf"]
  ],
  tips: [
    ["Once accounts have checked the bill or put it in a payment request, the cost is locked and the job cannot be sent back or cancelled.","بعد أن تدقق الحسابات الفاتورة أو تضيفها إلى طلب دفع، تُقفل التكلفة ولا يمكن إرجاع العمل أو إلغاؤه."]
  ],
});
H("home", "MAINT_SUPERVISOR", {
  title: ["Home","الرئيسية"],
  what: ["Your maintenance overview for today: what is new, late, urgent or waiting for you to close.","نظرة عامة على الصيانة اليوم: ما هو جديد أو متأخر أو عاجل أو ينتظر إغلاقك."],
  steps: [
    ["Tap a tile, such as **New requests to assign**, **Overdue** or **Done — check & close**, to open that list.","اضغط على أي مربع، مثل **طلبات جديدة للإسناد** أو **متأخر** أو **منجز — للتدقيق والإغلاق**، لفتح تلك القائمة.",".tiles"],
    ["Work through **Needs attention** (new, done, overdue and urgent jobs); tap a row to open it, or **All jobs** for the full list.","راجع **يحتاج انتباه** (الأعمال الجديدة والمنجزة والمتأخرة والعاجلة)، واضغط على أي سطر لفتحه، أو **كل الأعمال** للقائمة الكاملة."],
    ["**Documents to renew** lists expired and expiring licenses; **Register** opens Licenses & Documents.","تعرض **وثائق للتجديد** التراخيص المنتهية والتي تقترب من الانتهاء، ويفتح **السجل** شاشة التراخيص والوثائق."],
    ["**Mandatory work — next 30 days** lists scheduled work; tap a row to open its job, or **Schedules**.","تعرض **الأعمال الإلزامية — الـ30 يومًا القادمة** الأعمال المجدولة، اضغط على السطر لفتح عمله، أو **الجداول**."],
    ["Use the buttons under **Open jobs by type** to see open jobs of one type.","استخدم الأزرار تحت **الأعمال المفتوحة حسب النوع** لعرض الأعمال المفتوحة من نوع واحد."],
    ["Tap **New job** to open a job yourself.","اضغط **عمل جديد** لفتح عمل بنفسك.","a[href=\"#/maintenance/new\"]"]
  ],
  tips: [
    ["Jobs from your schedules are created automatically before their due date, so check this page every morning.","تُنشأ أعمال الجداول تلقائيًا قبل موعد استحقاقها، لذا راجع هذه الصفحة كل صباح."]
  ],
});
H("jobs", "MAINT_SUPERVISOR", {
  title: ["Maintenance Jobs","أعمال الصيانة"],
  what: ["The full list of maintenance jobs, with filters, to plan and follow the work.","القائمة الكاملة لأعمال الصيانة مع عوامل التصفية، لتخطيط العمل ومتابعته."],
  steps: [
    ["Use the tabs: **Open**, **New**, **Assigned**, **In progress**, **To close**, **Closed** or **All**.","استخدم التبويبات: **مفتوح** و**جديد** و**مُسند** و**قيد التنفيذ** و**للإغلاق** و**مغلق** و**الكل**.",".seg"],
    ["Narrow the list by **Type**, **Place**, **Technician** or **Kind**, type in **Search**, or tick **Overdue only**, then tap **Show**.","ضيّق القائمة حسب **النوع** أو **المكان** أو **الفني**، أو اكتب في **بحث**، أو اختر **المتأخرة فقط**، ثم اضغط **عرض**.","#jf"],
    ["Tap a row to open the job to assign it, close it or enter its cost.","اضغط على أي سطر لفتح العمل وإسناده أو إغلاقه أو إدخال تكلفته."],
    ["Tap **New job** to open a job yourself.","اضغط **عمل جديد** لفتح عمل بنفسك.","a[href=\"#/maintenance/new\"]"],
    ["Tap **Excel** to download the list you see.","اضغط **إكسل** لتنزيل القائمة المعروضة.","[data-xlsx]"]
  ],
  tips: [
    ["Jobs are sorted with work in progress first, then by priority and due date.","تُرتب الأعمال بحيث يظهر ما هو قيد التنفيذ أولًا، ثم حسب الأولوية وتاريخ الاستحقاق."],
    ["When you come from Vehicles & Equipment, only that item's jobs show; tap **Show all** to see every job.","عند القدوم من المركبات والمعدات تظهر أعمال تلك المركبة أو المعدة فقط، اضغط **عرض الكل** لرؤية كل الأعمال."]
  ],
});
H("schedules", "MAINT_SUPERVISOR", {
  title: ["Mandatory Schedules","الجداول الإلزامية"],
  what: ["Repeating work such as vehicle services, fire extinguisher checks or pest control. A job is created automatically before each due date.","أعمال متكررة مثل صيانة المركبات وفحص طفايات الحريق ومكافحة الحشرات. يُنشأ العمل تلقائيًا قبل كل موعد استحقاق."],
  steps: [
    ["Tap **Add schedule** and fill in **Work to do**, **Type**, **Priority** and **Where** (with the branch or vehicle if needed).","اضغط **إضافة جدول** واملأ **أعمال للتنفيذ** و**النوع** و**الأولوية** و**أين** (مع الفرع أو المركبة عند الحاجة).","#sadd"],
    ["Set **Repeat every** and **Unit**, the **Next due date**, and **Create the job … days before**.","حدّد **التكرار كل** و**الوحدة** و**تاريخ الاستحقاق القادم** و**أنشئ العمل قبل … يوم**."],
    ["Optionally choose a **Technician** or **Contractor** and write a **Checklist / details**, then tap **Save**.","اختر إن شئت **الفني** أو **المقاول** واكتب **قائمة التحقق / التفاصيل**، ثم اضغط **حفظ**."],
    ["In the list, **Next due** is red when the date has passed; **Open job** opens the current job.","في القائمة يظهر **الاستحقاق القادم** بالأحمر إذا فات موعده، ويفتح **فتح العمل** العمل الحالي."],
    ["Tap **Edit** to change a schedule, or set **Status** to **Paused** to stop it for now.","اضغط **تعديل** لتغيير الجدول، أو اجعل **الحالة** **متوقف** لإيقافه مؤقتًا.","[data-edit]"]
  ],
  tips: [
    ["Each schedule has only one open job at a time; the next one is created after the current one is closed.","لكل جدول عمل مفتوح واحد فقط في كل مرة، ويُنشأ العمل التالي بعد إغلاق العمل الحالي."],
    ["When a job is created, the next due date moves forward by itself.","عند إنشاء العمل يتقدم تاريخ الاستحقاق القادم تلقائيًا."]
  ],
});
H("documents", "MAINT_SUPERVISOR", {
  title: ["Licenses & Documents","التراخيص والوثائق"],
  what: ["The register of government licenses, certificates and vehicle papers, with expiry dates and reminders.","سجل التراخيص الحكومية والشهادات وأوراق المركبات، مع تواريخ الانتهاء والتنبيهات."],
  steps: [
    ["Use the tabs **All**, **Expired**, **Expiring soon** and **Valid**; each shows a count.","استخدم التبويبات **الكل** و**منتهية** و**تنتهي قريبًا** و**سارية**، ويظهر بجانب كل منها العدد.",".seg"],
    ["Tap **Add document** and fill in the **Type**, **Name**, where it belongs, **Reference / license no.**, **Expires on** and **Warn … days before**.","اضغط **إضافة وثيقة** واملأ **النوع** و**الاسم** ومكانها و**المرجع / رقم الترخيص** و**تاريخ الانتهاء** و**التنبيه قبل … يوم**.","#dadd"],
    ["Tap **Start renewal job** and pick who will do it; the job number then shows under **Renewal**.","اضغط **بدء عمل التجديد** واختر من سينفذه، فيظهر رقم العمل تحت **التجديد**.","[data-job]"],
    ["When a document is renewed, tap **Renewed**, enter the **New expiry date**, then **Save renewal**.","عند تجديد الوثيقة اضغط **تم التجديد** وأدخل **تاريخ الانتهاء الجديد** ثم **حفظ التجديد**.","[data-renew]"],
    ["Tap **Edit** to correct a document or make it **Inactive (no longer needed)**.","اضغط **تعديل** لتصحيح الوثيقة أو جعلها **غير نشط (لم يعد مطلوبًا)**.","[data-edit]"],
    ["Tap **Excel** to download the list.","اضغط **إكسل** لتنزيل القائمة.","[data-xlsx]"]
  ],
  tips: [
    ["The new expiry date must be after the current one.","يجب أن يكون تاريخ الانتهاء الجديد بعد التاريخ الحالي."],
    ["Closing a renewal job asks for the new expiry date, so you do not need to press Renewed as well.","عند إغلاق عمل التجديد يُطلب تاريخ الانتهاء الجديد، فلا حاجة للضغط على تم التجديد أيضًا."]
  ],
});
H("assets", "MAINT_SUPERVISOR", {
  title: ["Vehicles & Equipment","المركبات والمعدات"],
  what: ["The vehicles and equipment that get maintained. They are picked when a problem is reported and on schedules and documents.","المركبات والمعدات التي تخضع للصيانة. يتم اختيارها عند الإبلاغ عن مشكلة وفي الجداول والوثائق."],
  steps: [
    ["Tap **Add** and choose the **Type** (vehicle or equipment), the **Name** and the **Plate / serial no.**","اضغط **إضافة** واختر **النوع** (مركبة أو معدات) و**الاسم** و**رقم اللوحة / التسلسلي**.","#aadd"],
    ["Set **Kept at** (and the branch if it is kept at a branch); for a vehicle, choose its **Driver (vehicles)**, then **Save**.","حدّد **موجود في** (والفرع إن كانت في فرع)، وللمركبة اختر **السائق (للمركبات)**، ثم اضغط **حفظ**."],
    ["The **Jobs** number opens all jobs for that item; **Cost SAR** is its total maintenance cost.","رقم **الأعمال** يفتح كل أعمالها، و**التكلفة (ريال)** هي إجمالي تكلفة صيانتها."],
    ["Tap **Edit** to change details, or set **Status** to **Inactive** when it is no longer used.","اضغط **تعديل** لتغيير البيانات، أو اجعل **الحالة** **غير نشط** عندما لا تعود مستخدمة.","[data-edit]"]
  ],
  tips: [
    ["The driver set on a vehicle sees its maintenance jobs under Maintenance.","السائق المحدد للمركبة يرى أعمال صيانتها في شاشة الصيانة."],
    ["Inactive items are not offered when someone reports a problem.","العناصر غير النشطة لا تظهر عند الإبلاغ عن مشكلة."]
  ],
});
H("technicians", "MAINT_SUPERVISOR", {
  title: ["Technicians","الفنيون"],
  what: ["Your own maintenance staff. Each technician has a login to see and finish their jobs.","فريق الصيانة الداخلي. لكل فني حساب دخول ليرى أعماله وينهيها."],
  steps: [
    ["Tap **Add technician**, enter the **Name**, **Login username** and **First password (min 8)**, then tap **Create login**.","اضغط **إضافة فني** وأدخل **الاسم** و**اسم المستخدم للدخول** و**كلمة المرور الأولى (8 أحرف على الأقل)**، ثم اضغط **إنشاء دخول**.","#tadd"],
    ["Give the technician the username and password; they choose their own password the first time they sign in.","أعطِ الفني اسم المستخدم وكلمة المرور، وسيختار كلمة مروره الخاصة عند أول دخول."],
    ["Check **Open jobs**, **Overdue** and **Done (30 days)** for each technician; tap the open jobs number to see those jobs.","راجع **الأعمال المفتوحة** و**متأخر** و**منجز (30 يومًا)** لكل فني، واضغط رقم الأعمال المفتوحة لرؤيتها."],
    ["Tap **Deactivate** when someone leaves: they are signed out at once and cannot sign in. **Activate** brings them back.","اضغط **إيقاف** عند مغادرة أحدهم: يُسجَّل خروجه فورًا ولا يستطيع الدخول. ويعيده **تفعيل**.","[data-act]"]
  ],
  tips: [
    ["Outside contractors are not added here: type a new contractor on a job. Accounts keep their bank details under **Company & Suppliers**.","لا يُضاف المقاولون الخارجيون هنا، بل يُكتب المقاول الجديد داخل العمل. وتحتفظ الحسابات ببياناتهم البنكية في **الشركة والموردون**."],
    ["Inactive technicians cannot be picked on jobs.","لا يمكن اختيار فني غير نشط في الأعمال."]
  ],
});
H("maint-costs", "MAINT_SUPERVISOR", {
  title: ["Maintenance Costs","تكاليف الصيانة"],
  what: ["What finished maintenance jobs cost in a period, excluding VAT (menu: **Costs**).","تكلفة أعمال الصيانة المنجزة خلال فترة، بدون الضريبة (في القائمة: **التكاليف**)."],
  steps: [
    ["Pick **From** and **To** dates and tap **Show**; the screen opens on the current month.","اختر تاريخي **من** و**إلى** ثم اضغط **عرض**، وتفتح الشاشة على الشهر الحالي.","#mcf"],
    ["If a warning says finished jobs have no cost entered, open those jobs and enter the cost.","إذا ظهر تنبيه بأن أعمالًا منجزة بلا تكلفة، فافتح تلك الأعمال وأدخل تكلفتها."],
    ["Read **Total**, **Contractors**, **Own technicians** and **Jobs finished**.","اقرأ **الإجمالي** و**المقاولون** و**الفنيون الداخليون** و**الأعمال المنجزة**.",".summary"],
    ["Compare spending **By type**, **By place**, **By contractor** and **By vehicle / equipment**.","قارن الإنفاق **حسب النوع** و**حسب المكان** و**حسب المقاول** و**حسب المركبة / المعدة**."],
    ["Tap a row under **Jobs** to open that job.","اضغط على أي سطر تحت **الأعمال** لفتح ذلك العمل."],
    ["Tap **Excel** or **Print / PDF** to share the report.","اضغط **إكسل** أو **طباعة / PDF** لمشاركة التقرير.","[data-xlsx]"]
  ],
  tips: [
    ["A job counts in the period of the day it was marked done, even before you close it.","يُحسب العمل في الفترة التي حُدد فيها كمنجز، حتى قبل أن تغلقه."]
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
