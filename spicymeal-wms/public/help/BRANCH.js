/* SpicyMeal ERP — how-to guides for the screens of this role (generated: do not edit by hand; English and Arabic).
   H(screen, roles, { title, what, steps: [[English, Arabic, element to point at]], tips: [[English, Arabic]] }) */
H("maintenance", "BRANCH WAREHOUSE_MANAGER DRIVER", {
  title: ["Maintenance","الصيانة"],
  what: ["Report anything that needs repair at your place or on your vehicle, and follow it until it is fixed.","أبلغ عن أي شيء يحتاج إلى إصلاح في موقعك أو في مركبتك، وتابعه حتى يُصلح."],
  steps: [
    ["Tap **Report a problem** to send a new request to the maintenance supervisor.","اضغط **الإبلاغ عن مشكلة** لإرسال طلب جديد إلى مشرف الصيانة.","a[href=\"#/maintenance/new\"]"],
    ["Tap **Open** for jobs not finished yet, or **All** to include closed, rejected and cancelled ones.","اضغط **مفتوح** لرؤية الأعمال التي لم تنتهِ بعد، أو **الكل** لرؤية المغلقة والمرفوضة والملغاة أيضًا.",".seg"],
    ["Follow the **Status** of each job: New, Assigned, In progress, Done — to check, then Closed.","تابع **الحالة** لكل عمل: جديد، ثم مُسند، ثم قيد التنفيذ، ثم منجز — للتدقيق، ثم مغلق."],
    ["**Due** is the date the supervisor set (**Overdue** in red means it is late); **Who** is the technician or contractor.","**الاستحقاق** هو التاريخ الذي حدده المشرف (و**متأخر** بالأحمر يعني أنه تأخر)، و**من** هو الفني أو المقاول."],
    ["Tap a row to open the job, read its notes or add one.","اضغط على أي سطر لفتح العمل وقراءة ملاحظاته أو إضافة ملاحظة."]
  ],
  tips: [
    ["You see the jobs for your branch, warehouse or factory, the ones you reported, and, for drivers, jobs on the vehicle assigned to you.","تظهر لك أعمال فرعك أو مستودعك أو المصنع، والأعمال التي أبلغت عنها، وللسائق أعمال المركبة المسندة إليه."]
  ],
});
H("maintenance/new", "BRANCH WAREHOUSE_MANAGER DRIVER", {
  title: ["Report a problem","الإبلاغ عن مشكلة"],
  what: ["Send a repair request to the maintenance supervisor.","أرسل طلب إصلاح إلى مشرف الصيانة."],
  steps: [
    ["Under **What kind of problem?** tap the type, for example lights, plumbing or vehicles.","من **ما نوع المشكلة؟** اختر النوع، مثل الإضاءة أو السباكة أو المركبات.",".cat-grid"],
    ["Write a **Short description**. In **Details (optional)** say where exactly, since when, and what you already tried.","اكتب **وصف مختصر**. وفي **التفاصيل (اختياري)** اذكر المكان بالضبط ومنذ متى وما الذي جربته.","[name=\"title\"]"],
    ["Choose the **Priority**; use **Urgent — stops work** only when work really cannot go on.","اختر **الأولوية**، واستخدم **عاجل — يوقف العمل** فقط عندما يتوقف العمل فعلًا.","[name=\"priority\"]"],
    ["If the problem is on a vehicle or a piece of equipment, pick it in the list. Drivers must pick the **Vehicle**; your own vehicle is already selected.","إذا كانت المشكلة في مركبة أو معدة فاخترها من القائمة. على السائق اختيار **مركبة**، ومركبتك مختارة مسبقًا.","[name=\"asset_id\"]"],
    ["Tap **Send request**. The job opens so you can follow it.","اضغط **إرسال الطلب**، فيُفتح العمل لتتابعه.",".actionbar button"]
  ],
  tips: [
    ["The place is filled in for you: your branch, your warehouse or factory, or where the chosen vehicle is kept.","يُحدَّد المكان تلقائيًا: فرعك، أو مستودعك أو المصنع، أو مكان المركبة المختارة."],
    ["While the request is still New, you can cancel it from the job screen.","ما دام الطلب بحالة جديد يمكنك إلغاؤه من شاشة العمل."]
  ],
});
H("maintenance/:id", "BRANCH WAREHOUSE_MANAGER DRIVER", {
  title: ["Maintenance job","عمل الصيانة"],
  what: ["Follow one repair request: its status, who is working on it, and what was done.","تابع طلب إصلاح واحد: حالته، ومن يعمل عليه، وما الذي تم."],
  steps: [
    ["The bar at the top shows the next step, for example **Waiting for the maintenance supervisor.**","يبيّن الشريط في الأعلى الخطوة التالية، مثل **بانتظار مشرف الصيانة.**"],
    ["See **Where**, **Reported by**, **Due**, **Technician** and **Contractor**; **Work done:** appears when the work is finished.","اطّلع على **أين** و**المُبلّغ** و**الاستحقاق** و**الفني** و**المقاول**، ويظهر **العمل المنجز:** عند انتهاء العمل."],
    ["Type in **Add a note or update** and tap **Add note** to tell the supervisor or technician something.","اكتب في **أضف ملاحظة أو تحديثًا** ثم اضغط **إضافة ملاحظة** لإبلاغ المشرف أو الفني بأي شيء.","#nf"],
    ["If you reported the job and it is still New, you can tap **Cancel**, then **Cancel job**.","إذا كنت أنت من أبلغ والعمل ما زال جديدًا، يمكنك الضغط على **إلغاء** ثم **إلغاء العمل**.","[data-a=\"cancel\"]"],
    ["See every change, with its time and who made it, under **History**.","تجد كل تغيير مع وقته ومن قام به في **السجل**.",".hist"]
  ],
  tips: [
    ["If the supervisor rejects the job, the reason is shown at the top.","إذا رفض المشرف العمل يظهر السبب في الأعلى."],
    ["When the work is done, the supervisor checks it and closes the job.","عند انتهاء العمل يدققه المشرف ثم يغلقه."],
    ["Notes cannot be added to rejected or cancelled jobs.","لا يمكن إضافة ملاحظات إلى عمل مرفوض أو ملغى."]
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
