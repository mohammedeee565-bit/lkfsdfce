  /* ========== المتغيرات ========== */
  let products = [],
      deleted = [],
      invoices = [],
      curInv = [],
      editIdx = -1,
      mdlCb = null;
  /* متغير رقمي يحفظ إجمالي الفاتورة الحالية - لا نقرأه من النص أبداً */
  let invTotalNum = 0;

  const CATS = ['هواتف', 'لابتوبات', 'أجهزة لوحية', 'كمبيوتر', 'سامسونج', 'أوبو', 'آيفون', 'ريدمي', 'إكسسوارات إلكترونية', 'تلفزيونات', 'سماعات', 'كاميرات', 'ألعاب إلكترونية', 'منتجات غذائية', 'مشروبات غازية', 'مخبوزات', 'فواكه وخضروات', 'لحوم ودجاج', 'ألبان وأجبان', 'توابل وبهارات', 'حلويات', 'مياه معدنية', 'قهوة و شاي', 'أدوية', 'منظفات ومعقمات', 'مستحضرات تجميل', 'عطور', 'العناية بالبشرة', 'العناية بالشعر', 'أدوات حلاقة', 'مستلزمات منزلية', 'أدوات مكتبية', 'ديكور منزلي', 'أثاث', 'أجهزة منزلية', 'أدوات مطبخ', 'إضاءة', 'ملابس رجالية', 'ملابس نسائية', 'ملابس أطفال', 'أحذية', 'حقائب', 'ساعات', 'مجوهرات', 'معدات رياضية', 'ملابس رياضية', 'ألعاب أطفال', 'كتب ومجلات', 'موسيقى وأفلام', 'إكسسوارات سيارات', 'زيوت وتشحيم', 'إطارات', 'مستلزمات حيوانات أليفة', 'أطعمة حيوانات', 'هدايا', 'بطاقات تهنئة', 'أخرى'];

  const $ = id => document.getElementById(id);
  const esc = s => {
      const d = document.createElement('div');
      d.textContent = s;
      return d.innerHTML;
  };

  /* تنسيق الأرقام - نستخدم en-US عشان الأرقام تبقى إنجليزية و parseFloat يشتغل */
  function fmtM(n) {
      return Number(n).toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
      });
  }

  function fmtN(n) {
      return Number(n).toLocaleString('en-US', {
          maximumFractionDigits: 0
      });
  }

  /* ========== إشعارات ========== */
  function toast(m, t) {
      t = t || 'inf';
      const ic = {
          suc: 'fa-check-circle',
          err: 'fa-xmark-circle',
          wrn: 'fa-triangle-exclamation',
          inf: 'fa-circle-info'
      };
      const el = document.createElement('div');
      el.className = 'toast ' + t;
      el.innerHTML = '<i class="fa-solid ' + (ic[t] || ic.inf) + '"></i> ' + m;
      $('toastC').appendChild(el);
      setTimeout(function() {
          el.remove();
      }, 3000);
  }

  /* ========== نافذة تأكيد ========== */
  function showMdl(t, m, cb) {
      $('mdlT').textContent = t;
      $('mdlM').textContent = m;
      $('mdlOv').classList.add('on');
      mdlCb = cb;
  }
  $('mdlY').onclick = function() {
      $('mdlOv').classList.remove('on');
      if (mdlCb) mdlCb();
      mdlCb = null;
  };
  $('mdlN').onclick = function() {
      $('mdlOv').classList.remove('on');
      mdlCb = null;
  };
  $('mdlOv').addEventListener('click', function(e) {
      if (e.target === $('mdlOv')) {
          $('mdlOv').classList.remove('on');
          mdlCb = null;
      }
  });

  /* ========== الوضع الليلي/النهاري ========== */
  function loadThm() {
      if (localStorage.getItem('ps_thm') === 'light') {
          document.body.classList.add('light-mode');
          $('thmIc').className = 'fa-solid fa-sun';
      } else {
          $('thmIc').className = 'fa-solid fa-moon';
      }
  }
  $('thmBtn').onclick = function() {
      document.body.classList.toggle('light-mode');
      var l = document.body.classList.contains('light-mode');
      localStorage.setItem('ps_thm', l ? 'light' : 'dark');
      $('thmIc').className = l ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
  };

  /* ========== تبويبات ========== */
  document.querySelectorAll('.tab').forEach(function(b) {
      b.addEventListener('click', function() {
          document.querySelectorAll('.tab').forEach(function(x) {
              x.classList.remove('on');
          });
          document.querySelectorAll('.pnl').forEach(function(x) {
              x.classList.remove('on');
          });
          b.classList.add('on');
          $(b.dataset.t).classList.add('on');
          if (b.dataset.t === 'v') loadInvCmb();
          if (b.dataset.t === 'd') renderDel();
      });
  });

  /* ========== القوائم المنسدلة القابلة للبحث ========== */
  function openCmb(id) {
      var cb = $(id);
      var was = cb.classList.contains('open');
      document.querySelectorAll('.cmb.open').forEach(function(c) {
          if (c.id !== id) c.classList.remove('open');
      });
      if (!was) {
          cb.classList.add('open');
          var si = cb.querySelector('.cmb-srch input');
          si.value = '';
          fltCmb(id, '');
          setTimeout(function() {
              si.focus();
          }, 50);
      }
  }
  document.addEventListener('click', function(e) {
      if (!e.target.closest('.cmb')) {
          document.querySelectorAll('.cmb.open').forEach(function(c) {
              c.classList.remove('open');
          });
      }
  });

  function fltCmb(id, q) {
      var cb = $(id);
      var ql = q.toLowerCase().trim();
      cb.querySelectorAll('.cmb-opt').forEach(function(o) {
          o.classList.toggle('hid', ql && !o.textContent.toLowerCase().includes(ql));
      });
  }

  function selCmb(id, val, idx) {
      var cb = $(id);
      cb.dataset.selected = val;
      cb.dataset.sidx = (idx !== undefined) ? String(idx) : '';
      var v = cb.querySelector('.cmb-v');
      v.textContent = val;
      v.classList.remove('ph');
      cb.classList.remove('open');
      cb.querySelectorAll('.cmb-opt').forEach(function(o) {
          o.classList.remove('sel');
      });
      if (idx !== undefined) {
          var o = cb.querySelector('.cmb-opt[data-idx="' + idx + '"]');
          if (o) o.classList.add('sel');
      }
  }

  function getCmbVal(id) {
      return $(id).dataset.selected || '';
  }

  function getCmbIdx(id) {
      var i = $(id).dataset.sidx;
      return (i !== '' && i !== undefined) ? parseInt(i) : -1;
  }

  function rstCmb(id, ph) {
      var cb = $(id);
      cb.dataset.selected = '';
      cb.dataset.sidx = '';
      var v = cb.querySelector('.cmb-v');
      v.textContent = ph;
      v.classList.add('ph');
      cb.querySelectorAll('.cmb-opt').forEach(function(o) {
          o.classList.remove('sel');
      });
  }

  /* بناء خيارات الفئات */
  function buildCatOpts() {
      var c = $('catOpts');
      c.innerHTML = '';
      CATS.forEach(function(cat) {
          var d = document.createElement('div');
          d.className = 'cmb-opt';
          d.textContent = cat;
          d.dataset.idx = cat;
          d.onclick = function() {
              selCmb('catCmb', cat, cat);
          };
          c.appendChild(d);
      });
  }

  /* بناء خيارات المنتجات للفاتورة */
  function loadInvCmb() {
      var c = $('invOpts');
      c.innerHTML = '';
      products.forEach(function(p, i) {
          if (p.quantity > 0) {
              var d = document.createElement('div');
              d.className = 'cmb-opt';
              d.dataset.idx = String(i);
              d.textContent = p.title + ' — ' + p.quantity + ' متوفر — بيع: ' + fmtM(p.unitTotal);
              d.onclick = function() {
                  selCmb('invCmb', p.title, i);
              };
              c.appendChild(d);
          }
      });
      rstCmb('invCmb', 'اختر منتجًا');
  }

  /* ========== حساب المجموع ========== */
  function calcTot() {
      var sell = parseFloat($('fSell').value) || 0;
      var tax = parseFloat($('fTax').value) || 0;
      var ads = parseFloat($('fAds').value) || 0;
      var disc = parseFloat($('fDisc').value) || 0;
      var qty = parseInt($('fQty').value) || 1;
      var unit = sell + (sell * tax / 100) + ads - (sell * disc / 100);
      var tot = unit * qty;
      $('totD').textContent = fmtM(tot);
      return {
          unit: unit,
          tot: tot,
          qty: qty
      };
  }
  ['fSell', 'fTax', 'fAds', 'fDisc', 'fQty'].forEach(function(id) {
      $(id).addEventListener('input', calcTot);
  });

  /* ========== إنشاء / تحديث منتج ========== */
  $('crtBtn').addEventListener('click', function() {
      var name = $('fN').value.trim();
      var cat = getCmbVal('catCmb');
      var buy = parseFloat($('fBuy').value);
      var sell = parseFloat($('fSell').value);
      var qty = parseInt($('fQty').value) || 1;
      var tax = parseFloat($('fTax').value) || 0;
      var ads = parseFloat($('fAds').value) || 0;
      var disc = parseFloat($('fDisc').value) || 0;

      if (!name) return toast('أدخل اسم المنتج', 'err');
      if (isNaN(buy) || buy < 0) return toast('أدخل سعر الشراء', 'err');
      if (isNaN(sell) || sell <= 0) return toast('أدخل سعر البيع', 'err');
      if (!cat) return toast('اختر الفئة', 'err');
      if (qty < 1) return toast('الكمية يجب أن تكون 1 على الأقل', 'err');

      var res = calcTot();
      var prod = {
          title: name,
          category: cat,
          purchasePrice: buy,
          sellingPrice: sell,
          taxes: tax,
          ads: ads,
          discount: disc,
          unitTotal: res.unit,
          total: res.tot,
          quantity: qty
      };

      if (editIdx >= 0) {
          var old = products[editIdx];
          products[editIdx] = prod;
          editIdx = -1;
          $('crtBtn').innerHTML = '<i class="fa-solid fa-plus"></i> إضافة المنتج';
          toast('تم تحديث المنتج', 'suc');
      } else {
          products.push(prod);
          toast('تم إضافة المنتج', 'suc');
      }
      save();
      renderProd();
      updStats();
      clrForm();
  });

  function clrForm() {
      ['fN', 'fBuy', 'fSell', 'fTax', 'fAds', 'fDisc'].forEach(function(id) {
          $(id).value = '';
      });
      $('fQty').value = '1';
      $('totD').textContent = '0.00';
      rstCmb('catCmb', 'اختر الفئة');
      editIdx = -1;
      $('crtBtn').innerHTML = '<i class="fa-solid fa-plus"></i> إضافة المنتج';
  }

  /* ========== عرض المنتجات ========== */
  function renderProd(list) {
      list = list || products;
      var tb = $('pList'),
          em = $('empP');
      if (!list.length) {
          tb.innerHTML = '';
          em.style.display = 'block';
          return;
      }
      em.style.display = 'none';
      tb.innerHTML = list.map(function(p, i) {
          var ri = products.indexOf(p);
          return '<tr>' +
              '<td style="color:var(--tx3);font-weight:600">' + (i + 1) + '</td>' +
              '<td style="font-weight:700">' + esc(p.title) + '</td>' +
              '<td><span class="cat-tag">' + esc(p.category) + '</span></td>' +
              '<td>' + p.quantity + '</td>' +
              '<td>' + fmtM(p.purchasePrice) + '</td>' +
              '<td>' + fmtM(p.sellingPrice) + '</td>' +
              '<td>' + p.taxes + '%</td>' +
              '<td>' + p.discount + '%</td>' +
              '<td style="font-weight:700;color:var(--accent)">' + fmtM(p.total) + '</td>' +
              '<td><div class="td-act">' +
              '<button class="btn btn-gh btn-sm" onclick="editProd(' + ri + ')"><i class="fa-solid fa-pen"></i></button>' +
              '<button class="btn btn-d btn-sm" onclick="delProd(' + ri + ')"><i class="fa-solid fa-trash"></i></button>' +
              '</div></td></tr>';
      }).join('');
  }

  /* ========== تعديل منتج ========== */
  window.editProd = function(i) {
      var p = products[i];
      $('fN').value = p.title;
      $('fBuy').value = p.purchasePrice;
      $('fSell').value = p.sellingPrice;
      $('fTax').value = p.taxes;
      $('fAds').value = p.ads;
      $('fDisc').value = p.discount;
      $('fQty').value = p.quantity;
      selCmb('catCmb', p.category, p.category);
      calcTot();
      editIdx = i;
      $('crtBtn').innerHTML = '<i class="fa-solid fa-pen-to-square"></i> تحديث المنتج';
      window.scrollTo({
          top: 0,
          behavior: 'smooth'
      });
      toast('عدّل البيانات ثم اضغط تحديث', 'inf');
  };

  /* ========== حذف منتج ========== */
  window.delProd = function(i) {
      showMdl('حذف المنتج', 'هل تريد حذف "' + products[i].title + '"؟ يمكنك استرجاعه لاحقًا.', function() {
          deleted.push(Object.assign({}, products[i]));
          products.splice(i, 1);
          save();
          renderProd();
          updStats();
          toast('تم نقل المنتج إلى المحذوفات', 'wrn');
      });
  };

  /* ========== بحث ========== */
  function doSearch() {
      var n = $('sN').value.trim().toLowerCase();
      var c = $('sC').value.trim().toLowerCase();
      if (!n && !c) return renderProd();
      var f = products.filter(function(p) {
          var mn = !n || p.title.toLowerCase().includes(n);
          var mc = !c || p.category.toLowerCase().includes(c);
          return mn && mc;
      });
      renderProd(f);
      if (!f.length) toast('لا توجد نتائج', 'wrn');
  }
  $('sN').addEventListener('input', doSearch);
  $('sC').addEventListener('input', doSearch);

  function clrSrc() {
      $('sN').value = '';
      $('sC').value = '';
      renderProd();
  }

  function sumName() {
      var t = $('sN').value.trim();
      if (!t) return toast('أدخل اسم في حقل البحث', 'err');
      var f = products.filter(function(p) {
          return p.title.toLowerCase().includes(t.toLowerCase());
      });
      if (!f.length) return toast('لا توجد نتائج لـ "' + t + '"', 'wrn');
      var s = f.reduce(function(s, p) {
          return s + p.total;
      }, 0);
      toast('المجموع: ' + fmtM(s) + ' (' + f.length + ' منتج)', 'suc');
  }

  function sumCat() {
      var t = $('sC').value.trim();
      if (!t) return toast('أدخل فئة في حقل البحث', 'err');
      var f = products.filter(function(p) {
          return p.category.toLowerCase().includes(t.toLowerCase());
      });
      if (!f.length) return toast('لا توجد نتائج في "' + t + '"', 'wrn');
      var s = f.reduce(function(s, p) {
          return s + p.total;
      }, 0);
      toast('مجموع الفئة: ' + fmtM(s) + ' (' + f.length + ' منتج)', 'suc');
  }

  /* ========== الفواتير ========== */
  window.addInv = function() {
      var idx = getCmbIdx('invCmb');
      var qty = parseInt($('iQ').value);
      if (idx < 0) return toast('اختر منتجًا', 'err');
      if (isNaN(qty) || qty < 1) return toast('أدخل كمية صحيحة', 'err');
      var p = products[idx];
      if (qty > p.quantity) return toast('الكمية المتوفرة فقط ' + p.quantity, 'err');

      var ex = curInv.find(function(x) {
          return x._si === idx;
      });
      if (ex) {
          if (ex.sq + qty > p.quantity) return toast('تجاوزت الكمية المتوفرة', 'err');
          ex.sq += qty;
      } else {
          curInv.push({
              title: p.title,
              purchasePrice: p.purchasePrice,
              unitTotal: p.unitTotal,
              sq: qty,
              _si: idx
          });
      }
      $('iQ').value = '1';
      renderInvItems();
      rstCmb('invCmb', 'اختر منتجًا');
      toast('تمت الإضافة', 'suc');
  };

  function renderInvItems() {
      var tb = $('invBody'),
          em = $('empI');
      if (!curInv.length) {
          tb.innerHTML = '';
          em.style.display = 'block';
          invTotalNum = 0;
          $('invTot').textContent = '0.00';
          return;
      }
      em.style.display = 'none';
      var g = 0;
      tb.innerHTML = curInv.map(function(it, i) {
          var ln = it.unitTotal * it.sq;
          var cost = it.purchasePrice * it.sq;
          var profit = ln - cost;
          g += ln;
          return '<tr>' +
              '<td style="font-weight:600">' + esc(it.title) + '</td>' +
              '<td>' + it.sq + '</td>' +
              '<td>' + fmtM(it.purchasePrice) + '</td>' +
              '<td>' + fmtM(it.unitTotal) + '</td>' +
              '<td style="font-weight:700;color:' + (profit >= 0 ? 'var(--success)' : 'var(--danger)') + '">' + fmtM(profit) + '</td>' +
              '<td style="font-weight:700;color:var(--gold)">' + fmtM(ln) + '</td>' +
              '<td><button class="btn btn-d btn-sm" onclick="rmInv(' + i + ')"><i class="fa-solid fa-xmark"></i></button></td>' +
              '</tr>';
      }).join('');
      /* نحفظ القيمة كرقم في المتغير - لا نقرأها من النص */
      invTotalNum = g;
      $('invTot').textContent = fmtM(g);
  }

  window.rmInv = function(i) {
      curInv.splice(i, 1);
      renderInvItems();
  };

  window.saveInv = function() {
      var nm = $('iN').value.trim();
      var ph = $('iP').value.trim();
      if (!nm) return toast('أدخل اسم العميل', 'err');
      if (!curInv.length) return toast('أضف منتجات للفاتورة', 'err');

      /* نخصم الكميات من المخزون */
      curInv.forEach(function(it) {
          var s = products[it._si];
          if (s) s.quantity -= it.sq;
      });

      var tq = curInv.reduce(function(s, x) {
          return s + x.sq;
      }, 0);

      /* نحسب إجمالي الربح في هذه الفاتورة من المتغير الرقمي */
      var invProfit = 0;
      curInv.forEach(function(it) {
          var sellLine = it.unitTotal * it.sq;
          var costLine = it.purchasePrice * it.sq;
          invProfit += (sellLine - costLine);
      });

      invoices.push({
          id: Date.now(),
          date: new Date().toLocaleDateString('ar-EG', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
          }),
          client: nm,
          phone: ph,
          items: curInv.map(function(x) {
              return {
                  title: x.title,
                  sq: x.sq,
                  unitTotal: x.unitTotal,
                  purchasePrice: x.purchasePrice
              };
          }),
          total: invTotalNum,
          profit: invProfit,
          tq: tq
      });

      curInv = [];
      invTotalNum = 0;
      $('iN').value = '';
      $('iP').value = '';
      save();
      renderInvItems();
      renderInvs();
      renderProd();
      updStats();
      loadInvCmb();
      toast('تم حفظ الفاتورة بنجاح — الربح: ' + fmtM(invProfit), 'suc');
  };

  function renderInvs() {
      var tb = $('invList'),
          em = $('empV');
      if (!invoices.length) {
          tb.innerHTML = '';
          em.style.display = 'block';
          return;
      }
      em.style.display = 'none';
      tb.innerHTML = invoices.map(function(v, i) {
          var pf = v.profit || 0;
          return '<tr>' +
              '<td style="color:var(--tx3);font-weight:600">' + (i + 1) + '</td>' +
              '<td>' + v.date + '</td>' +
              '<td style="font-weight:600">' + esc(v.client) + '</td>' +
              '<td>' + (v.phone || '—') + '</td>' +
              '<td>' + v.tq + '</td>' +
              '<td style="font-weight:700;color:var(--gold)">' + fmtM(v.total) + '</td>' +
              '<td style="font-weight:700;color:' + (pf >= 0 ? 'var(--success)' : 'var(--danger)') + '">' + fmtM(pf) + '</td>' +
              '<td><div class="td-act">' +
              '<button class="btn btn-gh btn-sm" onclick="prnInv(' + i + ')"><i class="fa-solid fa-print"></i></button>' +
              '<button class="btn btn-d btn-sm" onclick="delInv(' + i + ')"><i class="fa-solid fa-trash"></i></button>' +
              '</div></td></tr>';
      }).join('');
  }

  window.delInv = function(i) {
      showMdl('حذف الفاتورة', 'هل تريد حذف هذه الفاتورة نهائيًا؟', function() {
          invoices.splice(i, 1);
          save();
          renderInvs();
          updStats();
          toast('تم حذف الفاتورة', 'wrn');
      });
  };

  window.prnInv = function(i) {
      var v = invoices[i];
      var w = window.open('', '_blank');
      w.document.write('<!DOCTYPE html><html dir="rtl"><head><meta charset="UTF-8"><title>فاتورة</title>' +
          '<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap" rel="stylesheet">' +
          '<style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:Cairo,sans-serif;padding:40px;color:#1a1a1a}' +
          '.hd{text-align:center;margin-bottom:28px;border-bottom:3px solid #0a8c6a;padding-bottom:18px}' +
          '.hd h1{font-size:1.5rem;color:#0a8c6a}.hd p{color:#888;font-size:.82rem}' +
          '.mt{display:flex;justify-content:space-between;margin-bottom:22px;font-size:.88rem;flex-wrap:wrap;gap:10px}' +
          '.mt div{background:#f5f5f5;padding:10px 16px;border-radius:8px}' +
          'table{width:100%;border-collapse:collapse;margin-bottom:18px}' +
          'th{background:#0a8c6a;color:#fff;padding:11px;text-align:right;font-size:.78rem}' +
          'td{padding:9px 12px;border-bottom:1px solid #eee;text-align:right;font-size:.83rem}' +
          '.gr{font-size:1.3rem;font-weight:900;text-align:left;color:#0a8c6a;margin-top:8px}' +
          '.pf{font-size:1.1rem;font-weight:700;text-align:left;margin-top:6px}' +
          '</style></head><body>' +
          '<div class="hd"><h1>ProStock — فاتورة بيع</h1><p>نظام إدارة المنتجات المتقدم</p></div>' +
          '<div class="mt"><div><strong>العميل:</strong> ' + esc(v.client) + '</div>' +
          '<div><strong>الهاتف:</strong> ' + (v.phone || '—') + '</div>' +
          '<div><strong>التاريخ:</strong> ' + v.date + '</div></div>' +
          '<table><thead><tr><th>#</th><th>المنتج</th><th>الكمية</th><th>سعر الشراء</th><th>سعر البيع</th><th>الربح</th><th>الإجمالي</th></tr></thead>' +
          '<tbody>' + v.items.map(function(it, j) {
              var ln = it.unitTotal * it.sq;
              var cost = (it.purchasePrice || 0) * it.sq;
              var pf = ln - cost;
              return '<tr><td>' + (j + 1) + '</td><td>' + esc(it.title) + '</td><td>' + it.sq + '</td>' +
                  '<td>' + fmtM(it.purchasePrice || 0) + '</td><td>' + fmtM(it.unitTotal) + '</td>' +
                  '<td style="color:' + (pf >= 0 ? '#16a34a' : '#dc2626') + '">' + fmtM(pf) + '</td>' +
                  '<td style="font-weight:700">' + fmtM(ln) + '</td></tr>';
          }).join('') + '</tbody></table>' +
          '<div class="gr">الإجمالي: ' + fmtM(v.total) + '</div>' +
          '<div class="pf" style="color:' + ((v.profit || 0) >= 0 ? '#16a34a' : '#dc2626') + '">صافي الربح: ' + fmtM(v.profit || 0) + '</div>' +
          '</body></html>');
      w.document.close();
      w.onload = function() {
          w.print();
          w.close();
      };
  };

  /* ========== المحذوفات ========== */
  function renderDel() {
      var tb = $('dList'),
          em = $('empD'),
          bdg = $('dBdg');
      if (!deleted.length) {
          tb.innerHTML = '';
          em.style.display = 'block';
          bdg.style.display = 'none';
          return;
      }
      em.style.display = 'none';
      bdg.style.display = 'inline';
      bdg.textContent = deleted.length;
      tb.innerHTML = deleted.map(function(p, i) {
          return '<tr>' +
              '<td style="color:var(--tx3);font-weight:600">' + (i + 1) + '</td>' +
              '<td style="font-weight:700">' + esc(p.title) + '</td>' +
              '<td><span class="cat-tag">' + esc(p.category) + '</span></td>' +
              '<td>' + p.quantity + '</td>' +
              '<td>' + fmtM(p.purchasePrice) + '</td>' +
              '<td>' + fmtM(p.sellingPrice) + '</td>' +
              '<td style="font-weight:700;color:var(--accent)">' + fmtM(p.total) + '</td>' +
              '<td><div class="td-act">' +
              '<button class="btn btn-s btn-sm" onclick="rstDel(' + i + ')"><i class="fa-solid fa-rotate-left"></i></button>' +
              '<button class="btn btn-d btn-sm" onclick="prmDel(' + i + ')"><i class="fa-solid fa-fire"></i></button>' +
              '</div></td></tr>';
      }).join('');
  }
  window.rstDel = function(i) {
      products.push(Object.assign({}, deleted[i]));
      deleted.splice(i, 1);
      save();
      renderProd();
      renderDel();
      updStats();
      toast('تم استرجاع المنتج', 'suc');
  };
  window.prmDel = function(i) {
      showMdl('حذف نهائي', 'سيتم حذف هذا المنتج نهائيًا. هل أنت متأكد؟', function() {
          deleted.splice(i, 1);
          save();
          renderDel();
          updStats();
          toast('تم الحذف النهائي', 'err');
      });
  };

  /* ========== الإحصائيات ========== */
  function updStats() {
      var pc = products.length;

      /* قيمة المخزون = مجموع (سعر البيع لكل وحدة × الكمية) لكل المنتجات الحالية */
      var invVal = products.reduce(function(s, p) {
          return s + p.total;
      }, 0);

      /* إجمالي المشتريات = مجموع (سعر الشراء × الكمية) لكل المنتجات الحالية
         هذا يمثل التكلفة الفعلية للمخزون الموجود حالياً */
      var totalPurchases = products.reduce(function(s, p) {
          return s + (p.purchasePrice * p.quantity);
      }, 0);

      /* إجمالي المبيعات = مجموع إجمالي كل الفواتير */
      var totalSales = invoices.reduce(function(s, v) {
          return s + v.total;
      }, 0);

      /* صافي الربح = إجمالي المبيعات - تكلفة البضاعة المباعة
         نحسب تكلفة البضاعة المباعة من الفواتير المحفوظة */
      var cogs = 0;
      invoices.forEach(function(inv) {
          inv.items.forEach(function(item) {
              cogs += (item.purchasePrice || 0) * item.sq;
          });
      });
      var profit = totalSales - cogs;

      $('s1').textContent = fmtN(pc);
      $('s2').textContent = fmtM(invVal);
      $('s3').textContent = fmtM(totalPurchases);
      $('s4').textContent = fmtM(totalSales);

      $('s5').textContent = (profit >= 0 ? '' : '-') + fmtM(Math.abs(profit));
      $('s5').style.color = (profit >= 0) ? 'var(--success)' : 'var(--danger)';

      $('s6').textContent = fmtN(invoices.length);

      var bdg = $('dBdg');
      if (deleted.length) {
          bdg.style.display = 'inline';
          bdg.textContent = deleted.length;
      } else bdg.style.display = 'none';
  }

  /* ========== طباعة المنتجات ========== */
  window.prnProd = function() {
      if (!products.length) return toast('لا توجد منتجات', 'wrn');
      var w = window.open('', '_blank');
      w.document.write('<!DOCTYPE html><html dir="rtl"><head><meta charset="UTF-8"><title>قائمة المنتجات</title>' +
          '<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap" rel="stylesheet">' +
          '<style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:Cairo,sans-serif;padding:36px;color:#1a1a1a}' +
          'h1{text-align:center;color:#0a8c6a;margin-bottom:18px;font-size:1.3rem}' +
          'table{width:100%;border-collapse:collapse}' +
          'th{background:#0a8c6a;color:#fff;padding:10px;text-align:right;font-size:.76rem}' +
          'td{padding:8px 10px;border-bottom:1px solid #eee;text-align:right;font-size:.8rem}' +
          '</style></head><body><h1>ProStock — قائمة المنتجات</h1>' +
          '<table><thead><tr><th>#</th><th>المنتج</th><th>الفئة</th><th>الكمية</th><th>شراء</th><th>بيع</th><th>المجموع</th></tr></thead>' +
          '<tbody>' + products.map(function(p, i) {
              return '<tr><td>' + (i + 1) + '</td><td>' + esc(p.title) + '</td><td>' + esc(p.category) + '</td>' +
                  '<td>' + p.quantity + '</td><td>' + fmtM(p.purchasePrice) + '</td><td>' + fmtM(p.sellingPrice) + '</td>' +
                  '<td style="font-weight:700">' + fmtM(p.total) + '</td></tr>';
          }).join('') + '</tbody></table></body></html>');
      w.document.close();
      w.onload = function() {
          w.print();
          w.close();
      };
  };

  /* ========== تصدير / استيراد ========== */
  window.exportData = function() {
      var d = {
          products: products,
          deleted: deleted,
          invoices: invoices,
          date: new Date().toISOString()
      };
      var b = new Blob([JSON.stringify(d, null, 2)], {
          type: 'application/json'
      });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(b);
      a.download = 'ProStock_' + new Date().toISOString().slice(0, 10) + '.json';
      a.click();
      URL.revokeObjectURL(a.href);
      toast('تم تصدير البيانات', 'suc');
  };
  $('impF').addEventListener('change', function(e) {
      var f = e.target.files[0];
      if (!f) return;
      var r = new FileReader();
      r.onload = function(ev) {
          try {
              var d = JSON.parse(ev.target.result);
              if (d.products) {
                  products = d.products.map(function(p) {
                      return Object.assign({}, p, {
                          purchasePrice: p.purchasePrice !== undefined ? p.purchasePrice : (p.price || 0),
                          sellingPrice: p.sellingPrice !== undefined ? p.sellingPrice : (p.price || 0)
                      });
                  });
              }
              if (d.deleted) {
                  deleted = d.deleted.map(function(p) {
                      return Object.assign({}, p, {
                          purchasePrice: p.purchasePrice !== undefined ? p.purchasePrice : (p.price || 0),
                          sellingPrice: p.sellingPrice !== undefined ? p.sellingPrice : (p.price || 0)
                      });
                  });
              }
              if (d.invoices) invoices = d.invoices;
              save();
              renderProd();
              renderInvs();
              renderDel();
              updStats();
              toast('تم استيراد البيانات', 'suc');
          } catch (err) {
              toast('ملف غير صالح', 'err');
          }
      };
      r.readAsText(f);
      this.value = '';
  });

  /* ========== حفظ / تحميل ========== */
  function save() {
      localStorage.setItem('ps_p', JSON.stringify(products));
      localStorage.setItem('ps_d', JSON.stringify(deleted));
      localStorage.setItem('ps_v', JSON.stringify(invoices));
  }

  function load() {
      try {
          var p = localStorage.getItem('ps_p');
          var d = localStorage.getItem('ps_d');
          var v = localStorage.getItem('ps_v');
          if (p) {
              products = JSON.parse(p).map(function(x) {
                  return Object.assign({}, x, {
                      purchasePrice: x.purchasePrice !== undefined ? x.purchasePrice : (x.price || 0),
                      sellingPrice: x.sellingPrice !== undefined ? x.sellingPrice : (x.price || 0)
                  });
              });
          }
          if (d) {
              deleted = JSON.parse(d).map(function(x) {
                  return Object.assign({}, x, {
                      purchasePrice: x.purchasePrice !== undefined ? x.purchasePrice : (x.price || 0),
                      sellingPrice: x.sellingPrice !== undefined ? x.sellingPrice : (x.price || 0)
                  });
              });
          }
          if (v) invoices = JSON.parse(v);
      } catch (err) {
          toast('خطأ في تحميل البيانات المحفوظة', 'err');
      }
  }

  /* ========== تشغيل ========== */
  loadThm();
  buildCatOpts();
  load();
  renderProd();
  renderInvs();
  renderDel();
  updStats();