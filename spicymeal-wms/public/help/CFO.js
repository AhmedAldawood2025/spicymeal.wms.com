/* SpicyMeal ERP — how-to guides for the screens of this role (generated: do not edit by hand; English and Arabic).
   H(screen, roles, { title, what, steps: [[English, Arabic, element to point at]], tips: [[English, Arabic]] }) */
H("maintenance/:id", "CFO", {
  title: ["Maintenance job","عمل الصيانة"],
  what: ["See the details, cost and bill status of a maintenance job. This screen is view-only for you.","اطّلع على تفاصيل عمل الصيانة وتكلفته وحالة فاتورته. هذه الشاشة للعرض فقط بالنسبة لك."],
  steps: [
    ["Read the status, **Where**, **Technician**, **Contractor** and **Work done:**.","اقرأ الحالة و**أين** و**الفني** و**المقاول** و**العمل المنجز:**."],
    ["When a cost has been entered, the **Cost** box shows the amount excl. VAT, the contractor invoice number and the bill status.","عند إدخال التكلفة، يعرض مربع **التكلفة** المبلغ بدون الضريبة ورقم فاتورة المقاول وحالة الفاتورة.","#cf"],
    ["**Checked by accounts** shows who checked the bill and when; **Payment request** links to the request that pays it.","يبيّن **دققتها الحسابات** من دقق الفاتورة ومتى، ويفتح **طلب دفع** الطلب الذي يدفعها."],
    ["Read **Notes** and **History** to follow every step of the job.","اقرأ **ملاحظات** و**السجل** لتتابع كل خطوة في العمل.",".hist"],
    ["Tap **Back** to return to the screen you came from.","اضغط **رجوع** للعودة إلى الشاشة التي جئت منها."]
  ],
  tips: [
    ["Costs are entered by the maintenance supervisor or the accountant, and bills are checked by the accountant.","يُدخل التكلفة مشرف الصيانة أو المحاسب، ويدقق المحاسب الفواتير."]
  ],
});
H("maint-costs", "CFO ACCOUNTANT", {
  title: ["Maintenance Costs","تكاليف الصيانة"],
  what: ["What finished maintenance jobs cost in a period, excluding VAT.","تكلفة أعمال الصيانة المنجزة خلال فترة، بدون الضريبة."],
  steps: [
    ["Pick **From** and **To** dates and tap **Show**; the screen opens on the current month.","اختر تاريخي **من** و**إلى** ثم اضغط **عرض**، وتفتح الشاشة على الشهر الحالي.","#mcf"],
    ["Read **Total**, **Contractors**, **Own technicians** and **Jobs finished**.","اقرأ **الإجمالي** و**المقاولون** و**الفنيون الداخليون** و**الأعمال المنجزة**.",".summary"],
    ["Compare spending **By type**, **By place**, **By contractor** and **By vehicle / equipment**.","قارن الإنفاق **حسب النوع** و**حسب المكان** و**حسب المقاول** و**حسب المركبة / المعدة**."],
    ["Tap a row under **Jobs** to see that job.","اضغط على أي سطر تحت **الأعمال** لعرض ذلك العمل."],
    ["Tap **Excel** or **Print / PDF** to share the report.","اضغط **إكسل** أو **طباعة / PDF** لمشاركة التقرير.","[data-xlsx]"]
  ],
  tips: [
    ["A warning shows when finished jobs have no cost yet; the maintenance supervisor or the accountant enters it on the job.","يظهر تنبيه عندما تكون هناك أعمال منجزة بلا تكلفة، ويُدخلها مشرف الصيانة أو المحاسب داخل العمل."],
    ["A job counts in the period of the day it was marked done.","يُحسب العمل في الفترة التي حُدد فيها كمنجز."]
  ],
});
H("maint-bills", "CFO", {
  title: ["Maintenance Bills","فواتير الصيانة"],
  what: ["See contractor bills from maintenance jobs and where each one stands. The accountant checks them and puts them in payment requests.","اطّلع على فواتير المقاولين من أعمال الصيانة وحالة كل منها. يدققها المحاسب ويضيفها إلى طلبات الدفع."],
  steps: [
    ["Use the tabs **Needs checking**, **Checked**, **In payment request**, **Paid** and **All**.","استخدم التبويبات **تحتاج تدقيق** و**مُدققة** و**في طلب دفع** و**مدفوعة** و**الكل**.",".seg"],
    ["Each row shows the job, contractor, work, place, **Invoice no.**, status and amount excl. VAT.","يعرض كل سطر العمل والمقاول ونوع العمل والمكان و**رقم الفاتورة** والحالة والمبلغ بدون الضريبة."],
    ["Tap the payment request number under a status to open that request.","اضغط رقم طلب الدفع تحت الحالة لفتح ذلك الطلب."],
    ["Tap a row to see the job; it is view-only for you.","اضغط على السطر لعرض العمل، وهو للعرض فقط بالنسبة لك."],
    ["Tap **Excel** to download the list.","اضغط **إكسل** لتنزيل القائمة.","[data-xlsx]"]
  ],
  tips: [],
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
