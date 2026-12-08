/* SpicyMeal ERP — how-to guides for the screens of this role (generated: do not edit by hand; English and Arabic).
   H(screen, roles, { title, what, steps: [[English, Arabic, element to point at]], tips: [[English, Arabic]] }) */
H("maintenance/:id", "ACCOUNTANT", {
  title: ["Maintenance job","عمل الصيانة"],
  what: ["Check the cost and contractor bill of a maintenance job before it is paid.","دقّق تكلفة عمل الصيانة وفاتورة المقاول قبل الدفع."],
  steps: [
    ["Read the job, the **Contractor** and **Work done:** to see what the bill is for.","اقرأ العمل و**المقاول** و**العمل المنجز:** لتعرف سبب الفاتورة."],
    ["In **Cost**, fill in or correct the cost and the **Contractor invoice no.**, then tap **Save cost**.","في **التكلفة** أدخل أو صحّح التكلفة و**رقم فاتورة المقاول**، ثم اضغط **حفظ التكلفة**.","#cf"],
    ["When the work is done and the bill has a cost and invoice number, tap **Mark bill as checked**.","عندما يكون العمل منجزًا وللفاتورة تكلفة ورقم فاتورة، اضغط **تحديد الفاتورة كمُدققة**.","[data-a=\"check\"]"],
    ["Then tap **Add to payment request** to start a payment request for this contractor, or **Remove check** to undo.","ثم اضغط **إضافة لطلب دفع** لبدء طلب دفع لهذا المقاول، أو **إزالة التدقيق** للتراجع.","[data-a=\"uncheck\"]"],
    ["Once the bill is in a payment request, its number shows under **Payment request**; tap it to open the request.","عندما تدخل الفاتورة في طلب دفع يظهر رقمه تحت **طلب دفع**، اضغطه لفتح الطلب."],
    ["Tap **Back** to return to the screen you came from.","اضغط **رجوع** للعودة إلى الشاشة التي جئت منها."]
  ],
  tips: [
    ["Only contractor jobs have a bill to check.","فقط أعمال المقاولين لها فاتورة تحتاج تدقيق."],
    ["A checked bill cannot be changed until you remove the check; a bill in a payment request cannot be changed at all.","لا يمكن تعديل الفاتورة المدققة حتى تزيل التدقيق، ولا يمكن تعديل فاتورة دخلت في طلب دفع إطلاقًا."],
    ["Costs cannot be changed for a month closed at **Month-End**.","لا يمكن تعديل التكلفة في شهر مُقفل في **إقفال الشهر**."]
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
H("maint-bills", "ACCOUNTANT", {
  title: ["Maintenance Bills","فواتير الصيانة"],
  what: ["Contractor bills from maintenance jobs. Check each one, then add it to a payment request for the contractor.","فواتير المقاولين من أعمال الصيانة. دقّق كل فاتورة ثم أضفها إلى طلب دفع للمقاول."],
  steps: [
    ["Start with **Needs checking**: bills marked **Needs invoice no.** or **To check**.","ابدأ بـ **تحتاج تدقيق**: الفواتير المعلّمة **تحتاج رقم فاتورة** أو **للتدقيق**.",".seg"],
    ["Tap a row to open the job; add a missing invoice number or correct the cost, then **Save cost**.","اضغط على السطر لفتح العمل، وأضف رقم الفاتورة الناقص أو صحّح التكلفة، ثم **حفظ التكلفة**."],
    ["Compare it with the contractor invoice and tap **Mark bill as checked**.","قارنها بفاتورة المقاول ثم اضغط **تحديد الفاتورة كمُدققة**."],
    ["Tap **Add to payment request** on the job, or start a new payment request for the contractor and tick the checked bills.","اضغط **إضافة لطلب دفع** في العمل، أو ابدأ طلب دفع جديدًا للمقاول وحدّد الفواتير المدققة."],
    ["Follow the bills under **Checked**, **In payment request** and **Paid**; **All** shows every bill.","تابع الفواتير في **مُدققة** و**في طلب دفع** و**مدفوعة**، ويعرض **الكل** جميع الفواتير."],
    ["Tap **Excel** to download the list you see.","اضغط **إكسل** لتنزيل القائمة المعروضة.","[data-xlsx]"]
  ],
  tips: [
    ["A bill appears here once a cost is entered on a job with a contractor.","تظهر الفاتورة هنا بمجرد إدخال تكلفة على عمل له مقاول."],
    ["It stays **Needs invoice no.** until it has an invoice number and the work is done.","تبقى **تحتاج رقم فاتورة** حتى يُدخل رقم الفاتورة ويُنجز العمل."],
    ["Only checked bills can be added to a payment request.","لا يمكن إضافة إلا الفواتير المدققة إلى طلب الدفع."]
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
