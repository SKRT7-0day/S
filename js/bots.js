document.documentElement.classList.add('js')
;

/* Page transition: a library shape (cookie 12) grows from the tap point and covers the screen, then shrinks away on the next page */
(function () {
  var D = "M50 0.5154C52.56129 0.5154 55.12257 1.54619 57.00088 3.60779C59.49293 6.343 63.34969 7.37642 66.87547 6.25367C72.19039 4.5612 77.80961 7.80546 79.00135 13.25456C79.79192 16.86934 82.61526 19.69269 86.23005 20.48325C91.67914 21.67499 94.9234 27.29422 93.23093 32.60914C92.10819 36.13492 93.1416 39.99168 95.87682 42.48372C100 46.24034 100 52.72886 95.87682 56.48548C93.1416 58.97753 92.10819 62.83429 93.23093 66.36007C94.9234 71.67499 91.67914 77.29422 86.23005 78.48595C82.61526 79.27652 79.79192 82.09986 79.00135 85.71465C77.80961 91.16374 72.19039 94.408 66.87547 92.71553C63.34969 91.59279 59.49293 92.6262 57.00088 95.36142C53.24426 99.4846 46.75574 99.4846 42.99912 95.36142C40.50707 92.6262 36.65031 91.59279 33.12453 92.71553C27.80961 94.408 22.19039 91.16374 20.99865 85.71465C20.20808 82.09986 17.38474 79.27652 13.76995 78.48595C8.32086 77.29422 5.0766 71.67499 6.76907 66.36007C7.89181 62.83429 6.8584 58.97753 4.12318 56.48548C0 52.72886 0 46.24034 4.12318 42.48372C6.8584 39.99168 7.89181 36.13492 6.76907 32.60914C5.0766 27.29422 8.32086 21.67499 13.76995 20.48325C17.38474 19.69269 20.20808 16.86934 20.99865 13.25456C22.19039 7.80546 27.80961 4.5612 33.12453 6.25367C36.65031 7.37642 40.50707 6.343 42.99912 3.60779C44.87743 1.54619 47.43871 0.5154 50 0.5154Z";
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var KEY = 'skrt_pt', root = document.documentElement, ov = null;
  function build(x, y, color) {
    ov = document.createElement('div');
    ov.setAttribute('aria-hidden', 'true');
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483000;pointer-events:none;overflow:hidden';
    var d = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) * 2.5;
    ov.innerHTML = '<svg viewBox="0 0 100 100" style="position:absolute;left:' + x + 'px;top:' + y + 'px;width:100px;height:100px;margin:-50px 0 0 -50px;overflow:visible;will-change:transform"><path fill="' + color + '" d="' + D + '"/></svg>';
    root.appendChild(ov);
    var el = ov.firstChild;
    el.__k = d / 100;
    return el;
  }
  function cssColor() {
    var c = getComputedStyle(root).getPropertyValue('--primary').trim();
    return c || '#0B57D0';
  }
  // arriving: shape is full-screen, then shrinks back into the tap point
  var saved = null;
  try { saved = JSON.parse(sessionStorage.getItem(KEY) || 'null'); sessionStorage.removeItem(KEY); } catch (e) {}
  if (saved && !reduce && Date.now() - saved.t < 8000) {
    var el = build(saved.x, saved.y, saved.c);
    var anim = el.animate([
      { transform: 'scale(' + el.__k + ') rotate(90deg)' },
      { transform: 'scale(0) rotate(0deg)' }
    ], { duration: 650, delay: 80, easing: 'cubic-bezier(.2,0,0,1)', fill: 'both' });
    el.style.transform = 'scale(' + el.__k + ') rotate(90deg)';
    anim.onfinish = function () { ov && ov.remove(); ov = null; };
  }
  // leaving: grow from the tap point, then go
  var busy = false;
  document.addEventListener('click', function (e) {
    if (busy || reduce || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target && a.target !== '_self' || a.hasAttribute('download')) return;
    var u;
    try { u = new URL(a.href, location.href); } catch (err) { return; }
    if (u.origin !== location.origin || !/^https?:$/.test(u.protocol)) return;
    if (u.pathname === location.pathname && u.search === location.search) return;
    e.preventDefault(); busy = true;
    var r = a.getBoundingClientRect();
    var x = e.clientX || r.left + r.width / 2, y = e.clientY || r.top + r.height / 2, c = cssColor();
    var el = build(x, y, c);
    el.style.transform = 'scale(0)';
    var go = function () {
      try { sessionStorage.setItem(KEY, JSON.stringify({ x: x, y: y, c: c, t: Date.now() })); } catch (err) {}
      location.href = u.href;
    };
    var anim = el.animate([
      { transform: 'scale(0) rotate(0deg)' },
      { transform: 'scale(' + el.__k + ') rotate(90deg)' }
    ], { duration: 520, easing: 'cubic-bezier(.3,0,.8,.15)', fill: 'forwards' });
    anim.onfinish = go;
    setTimeout(go, 900);
  });
  // back/forward cache: never come back to a page with the cover stuck on it
  addEventListener('pageshow', function (e) { if (e.persisted && ov) { ov.remove(); ov = null; } busy = false; });
})();

;

/* Theme colour: pick a hue, every page re-tints (Material-style tonal palette), remembered in this browser */
(function () {
  var KEY = 'skrt_hue', root = document.documentElement;
  var OPTS = [["Blue", null, "M18.66366 27.24157C19.36237 26.2758 19.72933 25.07002 19.63259 23.80665C19.40337 20.81327 19.17414 17.81988 18.94492 14.82649C18.65075 10.98501 22.50072 8.176 26.06915 9.6285C28.86567 10.76681 31.66218 11.90511 34.45869 13.04341C36.80583 13.9988 39.49967 13.11752 40.82831 10.95962C42.40234 8.40318 43.97636 5.84675 45.55038 3.29031C47.57036 0.00959 52.33615 0 54.36931 3.27258C55.96266 5.83723 57.55601 8.40188 59.14935 10.96654C60.48667 13.11908 63.18403 13.98951 65.52731 13.02469C68.30335 11.88167 71.0794 10.73866 73.85545 9.59565C77.41801 8.1288 81.27925 10.9223 81.00054 14.76494C80.78212 17.77633 80.5637 20.78773 80.34528 23.79912C80.16195 26.32661 81.83254 28.61628 84.2954 29.21307C87.21311 29.92007 90.13083 30.62707 93.04854 31.33407C96.79291 32.24139 98.27474 36.77096 95.79061 39.71589C93.84385 42.02378 91.89709 44.33166 89.95033 46.63955C88.3164 48.57658 88.3221 51.4109 89.96382 53.34135C91.90873 55.62831 93.85364 57.91528 95.79856 60.20225C98.29451 63.13716 96.83092 67.67266 93.09023 68.59503C90.15873 69.31787 87.22723 70.04071 84.29572 70.76356C81.83528 71.37024 80.17392 73.66661 80.36741 76.19335C80.59663 79.18673 80.82586 82.18012 81.05508 85.17351C81.34925 89.01499 77.49928 91.824 73.93085 90.3715C71.13433 89.23319 68.33782 88.09489 65.54131 86.95659C63.19417 86.0012 60.50033 86.88248 59.17169 89.04038C57.59766 91.59682 56.02364 94.15325 54.44962 96.70969C52.42964 99.99041 47.66385 100 45.63069 96.72742C44.03734 94.16277 42.44399 91.59812 40.85065 89.03346C39.51333 86.88092 36.81597 86.01049 34.47269 86.97531C31.69665 88.11833 28.9206 89.26134 26.14455 90.40435C22.58199 91.8712 18.72075 89.0777 18.99946 85.23506C19.21788 82.22367 19.4363 79.21227 19.65472 76.20088C19.83805 73.67339 18.16746 71.38372 15.7046 70.78693C12.78689 70.07993 9.86917 69.37293 6.95146 68.66593C3.20709 67.75861 1.72526 63.22904 4.20939 60.28411C6.15615 57.97622 8.10291 55.66834 10.04967 53.36045C11.6836 51.42342 11.6779 48.5891 10.03618 46.65865C8.09127 44.37169 6.14636 42.08472 4.20144 39.79775C1.70549 36.86284 3.16908 32.32734 6.90977 31.40497C9.84127 30.68213 12.77277 29.95929 15.70428 29.23644C16.9345 28.9331 17.96495 28.20734 18.66366 27.24157Z"], ["Teal", 178, "M71.65248 87.28998C69.96478 88.26239 68.39561 89.44054 66.98289 90.80259C66.93294 90.85074 66.883 90.8989 66.83305 90.94705C57.44325 100 42.56941 99.9869 33.19557 90.91742C30.37493 88.18836 26.92722 86.19377 23.15537 85.10891C23.08869 85.08973 23.02202 85.07055 22.95534 85.05137C10.42035 81.44604 2.99478 68.55837 6.16226 55.90565C7.11537 52.09837 7.11888 48.11527 6.17248 44.30632C6.15575 44.23899 6.13902 44.17166 6.12229 44.10432C2.97711 31.44604 10.42537 18.57147 22.96669 14.98823C26.74045 13.91001 30.19166 11.9215 33.01711 9.19741C33.06706 9.14926 33.117 9.1011 33.16695 9.05295C42.55675 0 57.43059 0.0131 66.80443 9.08258C69.62507 11.81164 73.07278 13.80623 76.84463 14.89109C76.91131 14.91027 76.97798 14.92945 77.04466 14.94863C89.57965 18.55396 97.00522 31.44163 93.83774 44.09435C92.88463 47.90163 92.88112 51.88473 93.82752 55.69368C93.84425 55.76101 93.86098 55.82834 93.87771 55.89568C97.02289 68.55396 89.57463 81.42853 77.03331 85.01177C75.14643 85.55088 73.34019 86.31756 71.65248 87.28998Z"], ["Green", 140, "M50 9.81295C50.48267 9.44183 50.96535 9.07071 51.44802 8.69958C62.76251 0 78.77426 1.04157 88.86635 11.13365C98.95843 21.22574 100 37.23749 91.30042 48.55198C90.92929 49.03465 90.55817 49.51733 90.18705 50C90.55817 50.48267 90.92929 50.96535 91.30042 51.44802C100 62.76251 98.95843 78.77426 88.86635 88.86635C78.77426 98.95843 62.76251 100 51.44802 91.30042C50.96535 90.92929 50.48267 90.55817 50 90.18705C49.51733 90.55817 49.03465 90.92929 48.55198 91.30042C37.23749 100 21.22574 98.95843 11.13365 88.86635C1.04157 78.77426 0 62.76251 8.69958 51.44802C9.07071 50.96535 9.44183 50.48267 9.81295 50C9.44183 49.51733 9.07071 49.03465 8.69958 48.55198C0 37.23749 1.04157 21.22574 11.13365 11.13365C21.22574 1.04157 37.23749 0 48.55198 8.69958C49.03465 9.07071 49.51733 9.44183 50 9.81295Z"], ["Amber", 38, "M36.97482 18.63939C37.85384 16.00233 38.73286 13.36527 39.61188 10.72822C40.89663 6.87398 43.31206 3.49584 46.54368 1.03365C47.42094 0.36526 48.49308 0.00279 49.59596 0.00174C49.83341 0.00151 50.07087 0.00128 50.30833 0.00106C51.4112 0 52.48403 0.36042 53.36257 1.02713C56.5989 3.48312 59.02079 6.85663 60.31292 10.7084C61.19698 13.34377 62.08105 15.97914 62.96511 18.61451C65.45135 17.37139 67.9376 16.12827 70.42384 14.88515C74.05765 13.06824 78.15432 12.38751 82.18045 12.93158C83.27339 13.07927 84.28781 13.58108 85.06841 14.36019C85.23648 14.52793 85.40454 14.69568 85.57261 14.86343C86.35321 15.64253 86.85696 16.65599 87.00675 17.74864C87.55853 21.77372 86.88564 25.87169 85.07569 29.50898C83.83733 31.99759 82.59897 34.48621 81.36061 36.97482C83.99767 37.85384 86.63473 38.73286 89.27178 39.61188C93.12602 40.89663 96.50416 43.31206 98.96635 46.54368C99.63474 47.42094 99.99721 48.49308 99.99826 49.59596C99.99849 49.83341 99.99872 50.07087 99.99894 50.30833C100 51.4112 99.63958 52.48403 98.97287 53.36257C96.51688 56.5989 93.14337 59.02079 89.2916 60.31292C86.65623 61.19698 84.02086 62.08105 81.38549 62.96511C82.62861 65.45135 83.87173 67.9376 85.11485 70.42384C86.93176 74.05765 87.61249 78.15432 87.06842 82.18045C86.92073 83.27339 86.41892 84.28781 85.63981 85.06841C85.47207 85.23648 85.30432 85.40454 85.13657 85.57261C84.35747 86.35321 83.34401 86.85696 82.25136 87.00675C78.22628 87.55853 74.12831 86.88564 70.49102 85.07569C68.00241 83.83733 65.51379 82.59897 63.02518 81.36061C62.14616 83.99767 61.26714 86.63473 60.38812 89.27178C59.10337 93.12602 56.68794 96.50416 53.45632 98.96635C52.57906 99.63474 51.50692 99.99721 50.40404 99.99826C50.16659 99.99849 49.92913 99.99872 49.69167 99.99894C48.5888 100 47.51597 99.63958 46.63743 98.97287C43.4011 96.51688 40.97921 93.14337 39.68708 89.2916C38.80302 86.65623 37.91895 84.02086 37.03489 81.38549C34.54865 82.62861 32.0624 83.87173 29.57616 85.11485C25.94235 86.93176 21.84568 87.61249 17.81955 87.06842C16.72661 86.92073 15.71219 86.41892 14.93159 85.63981C14.76352 85.47207 14.59546 85.30432 14.42739 85.13657C13.64679 84.35747 13.14304 83.34401 12.99325 82.25136C12.44147 78.22628 13.11436 74.12831 14.92431 70.49102C16.16267 68.00241 17.40103 65.51379 18.63939 63.02518C16.00233 62.14616 13.36527 61.26714 10.72822 60.38812C6.87398 59.10337 3.49584 56.68794 1.03365 53.45632C0.36526 52.57906 0.00279 51.50692 0.00174 50.40404C0.00151 50.16659 0.00128 49.92913 0.00106 49.69167C0 48.5888 0.36042 47.51597 1.02713 46.63743C3.48312 43.4011 6.85663 40.97921 10.7084 39.68708C13.34377 38.80302 15.97914 37.91895 18.61451 37.03489C17.37139 34.54865 16.12827 32.0624 14.88515 29.57616C13.06824 25.94235 12.38751 21.84568 12.93158 17.81955C13.07927 16.72661 13.58108 15.71219 14.36019 14.93159C14.52793 14.76352 14.69568 14.59546 14.86343 14.42739C15.64253 13.64679 16.65599 13.14304 17.74864 12.99325C21.77372 12.44147 25.87169 13.11436 29.50898 14.92431C31.99759 16.16267 34.48621 17.40103 36.97482 18.63939Z"], ["Orange", 18, "M50 2.18241C54.87956 2.18241 59.75913 4.04001 63.48739 7.75521C66.53731 10.79446 70.52434 12.71451 74.80211 13.2041C85.2605 14.40105 92.78088 23.8313 91.62061 34.29383C91.14603 38.57329 92.13075 42.88761 94.41512 46.53736C100 55.46035 97.31601 67.21967 88.41266 72.83582C84.77095 75.13298 82.01184 78.59279 80.58263 82.65437C77.08848 92.5842 66.22122 97.81759 56.2792 94.35829C52.21263 92.94334 47.78737 92.94334 43.7208 94.35829C33.77878 97.81759 22.91152 92.5842 19.41737 82.65437C17.98816 78.59279 15.22905 75.13298 11.58734 72.83582C2.68399 67.21967 0 55.46035 5.58488 46.53736C7.86925 42.88761 8.85397 38.57329 8.37939 34.29383C7.21912 23.8313 14.7395 14.40105 25.19789 13.2041C29.47566 12.71451 33.46269 10.79446 36.51261 7.75521C40.24087 4.04001 45.12044 2.18241 50 2.18241Z"], ["Red", 4, "M87.13652 87.07754C81.04821 93.17583 71.59356 95.91329 62.19771 91.85918C60.83771 91.27237 59.47771 90.68556 58.11771 90.09875C52.94811 87.86818 47.08656 87.87298 41.92062 90.11202C40.57553 90.69501 39.23045 91.278 37.88537 91.86099C19.10697 100 0.04889 80.97312 8.15711 62.18141C8.74393 60.82141 9.33074 59.46141 9.91755 58.10142C12.14812 52.93182 12.14332 47.07026 9.90428 41.90432C9.32129 40.55924 8.73829 39.21416 8.1553 37.86907C0.0163 19.09067 19.04318 0.03259 37.83489 8.14082C39.19488 8.72763 40.55488 9.31444 41.91488 9.90125C47.08448 12.13182 52.94604 12.12702 58.11197 9.88798C59.45706 9.30499 60.80214 8.722 62.14722 8.13901C80.92562 0 99.9837 19.02688 91.87548 37.81859C91.28867 39.17859 90.70186 40.53859 90.11505 41.89858C87.88447 47.06818 87.88927 52.92974 90.12832 58.09568C90.71131 59.44076 91.2943 60.78584 91.87729 62.13093C95.94679 71.52013 93.22482 80.97925 87.13652 87.07754Z"], ["Pink", 335, "M50 17.03042C50.57874 16.14294 51.15748 15.25546 51.73622 14.36798C53.39833 11.81919 56.93888 10.24416 60.75185 10.35733C64.52641 10.46935 67.90025 12.13688 69.49402 14.67816C69.7441 15.07694 69.99419 15.47571 70.24428 15.87448C71.12148 17.27317 71.65614 18.77654 71.82327 20.31427C71.90471 21.06359 71.98615 21.81291 72.06759 22.56223C74.65048 18.17169 82.45031 17.18233 86.85214 20.6869C86.95358 20.76765 87.05501 20.84841 87.15644 20.92917C89.74592 22.9908 91.32934 25.63698 91.6537 28.44486C91.67894 28.66334 91.70418 28.88182 91.72942 29.10031C92.12547 32.52882 90.74641 35.94051 87.87276 38.64135C88.07654 38.63623 88.28032 38.6311 88.48409 38.62598C91.75362 38.54374 94.85091 39.71331 96.68567 41.72299C98.84553 44.08876 100 46.88063 100 49.73812C100 49.91271 100 50.08729 100 50.26188C100 53.11937 98.84553 55.91124 96.68567 58.27701C94.85091 60.28669 91.75362 61.45626 88.48409 61.37402C88.28032 61.3689 88.07654 61.36377 87.87276 61.35865C90.74641 64.05949 92.12547 67.47118 91.72942 70.89969C91.70418 71.11818 91.67894 71.33666 91.6537 71.55514C91.32934 74.36302 89.74592 77.0092 87.15644 79.07083C87.05501 79.15159 86.95358 79.23235 86.85214 79.3131C82.45031 82.81767 74.65048 81.82831 72.06759 77.43777C71.98615 78.18709 71.90471 78.93641 71.82327 79.68573C71.65614 81.22346 71.12148 82.72683 70.24428 84.12552C69.99419 84.52429 69.7441 84.92306 69.49402 85.32184C67.90025 87.86312 64.52641 89.53065 60.75185 89.64267C56.93888 89.75584 53.39833 88.18081 51.73622 85.63202C51.15748 84.74454 50.57874 83.85706 50 82.96958C49.42126 83.85706 48.84252 84.74454 48.26378 85.63202C46.60167 88.18081 43.06112 89.75584 39.24815 89.64267C35.47359 89.53065 32.09975 87.86312 30.50598 85.32184C30.2559 84.92306 30.00581 84.52429 29.75572 84.12552C28.87852 82.72683 28.34386 81.22346 28.17673 79.68573C28.09529 78.93641 28.01385 78.18709 27.93241 77.43777C25.34952 81.82831 17.54969 82.81767 13.14786 79.3131C13.04642 79.23235 12.94499 79.15159 12.84356 79.07083C10.25408 77.0092 8.67066 74.36302 8.3463 71.55514C8.32106 71.33666 8.29582 71.11818 8.27058 70.89969C7.87453 67.47118 9.25359 64.05949 12.12724 61.35865C11.92346 61.36377 11.71968 61.3689 11.51591 61.37402C8.24638 61.45626 5.14909 60.28669 3.31433 58.27701C1.15447 55.91124 0 53.11937 0 50.26188C0 50.08729 0 49.91271 0 49.73812C0 46.88063 1.15447 44.08876 3.31433 41.72299C5.14909 39.71331 8.24638 38.54374 11.51591 38.62598C11.71968 38.6311 11.92346 38.63623 12.12724 38.64135C9.25359 35.94051 7.87453 32.52882 8.27058 29.10031C8.29582 28.88182 8.32106 28.66334 8.3463 28.44486C8.67066 25.63698 10.25408 22.9908 12.84356 20.92917C12.94499 20.84841 13.04642 20.76765 13.14786 20.6869C17.54969 17.18233 25.34952 18.17169 27.93241 22.56223C28.01385 21.81291 28.09529 21.06359 28.17673 20.31427C28.34386 18.77654 28.87852 17.27317 29.75572 15.87448C30.00581 15.47571 30.2559 15.07694 30.50598 14.67816C32.09975 12.13688 35.47359 10.46935 39.24815 10.35733C43.06112 10.24416 46.60167 11.81919 48.26378 14.36798C48.84252 15.25546 49.42126 16.14294 50 17.03042Z"], ["Purple", 280, "M50 0.5154C52.56129 0.5154 55.12257 1.54619 57.00088 3.60779C59.49293 6.343 63.34969 7.37642 66.87547 6.25367C72.19039 4.5612 77.80961 7.80546 79.00135 13.25456C79.79192 16.86934 82.61526 19.69269 86.23005 20.48325C91.67914 21.67499 94.9234 27.29422 93.23093 32.60914C92.10819 36.13492 93.1416 39.99168 95.87682 42.48372C100 46.24034 100 52.72886 95.87682 56.48548C93.1416 58.97753 92.10819 62.83429 93.23093 66.36007C94.9234 71.67499 91.67914 77.29422 86.23005 78.48595C82.61526 79.27652 79.79192 82.09986 79.00135 85.71465C77.80961 91.16374 72.19039 94.408 66.87547 92.71553C63.34969 91.59279 59.49293 92.6262 57.00088 95.36142C53.24426 99.4846 46.75574 99.4846 42.99912 95.36142C40.50707 92.6262 36.65031 91.59279 33.12453 92.71553C27.80961 94.408 22.19039 91.16374 20.99865 85.71465C20.20808 82.09986 17.38474 79.27652 13.76995 78.48595C8.32086 77.29422 5.0766 71.67499 6.76907 66.36007C7.89181 62.83429 6.8584 58.97753 4.12318 56.48548C0 52.72886 0 46.24034 4.12318 42.48372C6.8584 39.99168 7.89181 36.13492 6.76907 32.60914C5.0766 27.29422 8.32086 21.67499 13.76995 20.48325C17.38474 19.69269 20.20808 16.86934 20.99865 13.25456C22.19039 7.80546 27.80961 4.5612 33.12453 6.25367C36.65031 7.37642 40.50707 6.343 42.99912 3.60779C44.87743 1.54619 47.43871 0.5154 50 0.5154Z"], ["Indigo", 250, "M50 1.41506C53.64881 1.41506 57.29761 2.72595 60.18734 5.34774C63.12687 8.01471 66.99502 9.4226 70.96113 9.26908C78.75895 8.96723 85.51223 14.6339 86.56904 22.36567C87.10656 26.29818 89.16476 29.86309 92.30165 32.29484C98.46916 37.07596 100 45.7578 95.83968 52.35999C93.72367 55.71798 93.00887 59.77184 93.84876 63.65103C95.5001 71.27798 91.09222 78.91266 83.66142 81.29603C79.882 82.50825 76.72865 85.15422 74.87855 88.66573C71.24105 95.56977 62.95693 98.58494 55.73261 95.63428C52.0582 94.13353 47.9418 94.13353 44.26739 95.63428C37.04307 98.58494 28.75895 95.56977 25.12145 88.66573C23.27135 85.15422 20.118 82.50825 16.33858 81.29603C8.90778 78.91266 4.4999 71.27798 6.15124 63.65103C6.99113 59.77184 6.27633 55.71798 4.16032 52.35999C0 45.7578 1.53084 37.07596 7.69835 32.29484C10.83524 29.86309 12.89344 26.29818 13.43096 22.36567C14.48777 14.6339 21.24105 8.96723 29.03887 9.26908C33.00498 9.4226 36.87313 8.01471 39.81266 5.34774C42.70239 2.72595 46.35119 1.41506 50 1.41506Z"]];
  var PAL = "M17.5 12a1.5 1.5 0 0 1-1.5-1.5A1.5 1.5 0 0 1 17.5 9a1.5 1.5 0 0 1 1.5 1.5 1.5 1.5 0 0 1-1.5 1.5m-3-4A1.5 1.5 0 0 1 13 6.5 1.5 1.5 0 0 1 14.5 5 1.5 1.5 0 0 1 16 6.5 1.5 1.5 0 0 1 14.5 8m-5 0A1.5 1.5 0 0 1 8 6.5 1.5 1.5 0 0 1 9.5 5 1.5 1.5 0 0 1 11 6.5 1.5 1.5 0 0 1 9.5 8m-3 4A1.5 1.5 0 0 1 5 10.5 1.5 1.5 0 0 1 6.5 9 1.5 1.5 0 0 1 8 10.5 1.5 1.5 0 0 1 6.5 12M12 3a9 9 0 0 0-9 9 9 9 0 0 0 9 9 1.5 1.5 0 0 0 1.5-1.5c0-.39-.15-.74-.39-1-.23-.27-.38-.62-.38-1a1.5 1.5 0 0 1 1.5-1.5H16a5 5 0 0 0 5-5c0-4.42-4.03-8-9-8", CHK = "M21 7 9 19l-5.5-5.5 1.41-1.41L9 16.17 19.59 5.59z";
  function css(h) {
    var L = [
      ['primary', 'hsl(H 85% 38%)'], ['on-primary', '#fff'], ['primary-container', 'hsl(H 90% 91%)'], ['on-primary-cont', 'hsl(H 80% 15%)'],
      ['surface', 'hsl(H 40% 98%)'], ['surface-container', 'hsl(H 45% 94%)'], ['surface-high', 'hsl(H 18% 89%)'], ['outline', 'hsl(H 10% 78%)'],
      ['sky', 'hsl(H 90% 82%)'], ['sky-edge', 'hsl(H 70% 70%)'], ['on-sky', 'hsl(H 80% 20%)'], ['wave-base', 'hsl(H 70% 90%)'],
      ['card2', 'hsl(H 30% 91%)']
    ];
    var Dk = [
      ['primary', 'hsl(H 90% 82%)'], ['on-primary', 'hsl(H 80% 20%)'], ['primary-container', 'hsl(H 85% 32%)'], ['on-primary-cont', 'hsl(H 90% 90%)'],
      ['surface', 'hsl(H 8% 7%)'], ['surface-container', 'hsl(H 8% 11%)'], ['surface-high', 'hsl(H 7% 16%)'], ['outline', 'hsl(H 6% 27%)'],
      ['sky', 'hsl(H 70% 38%)'], ['sky-edge', 'hsl(H 75% 26%)'], ['on-sky', 'hsl(H 100% 94%)'], ['wave-base', 'hsl(H 35% 24%)'],
      ['card2', 'hsl(H 8% 15%)']
    ];
    function block(a) { return a.map(function (p) { return '--' + p[0] + ':' + p[1].replace('H', h) + ';'; }).join(''); }
    var sel = ':root:root, body.light-theme';
    return sel + '{' + block(L) + '}@media (prefers-color-scheme: dark){' + sel + '{' + block(Dk) + '}}';
  }
  function apply(h) {
    var st = document.getElementById('themeOv');
    if (h == null) { if (st) st.remove(); return; }
    if (!st) { st = document.createElement('style'); st.id = 'themeOv'; document.head.appendChild(st); }
    st.textContent = css(h);
  }
  var cur = null, busy = null;
  try { var v = localStorage.getItem(KEY); if (v !== null && v !== '' && !isNaN(+v)) cur = +v; } catch (e) {}
  apply(cur);

  function ui() {
    var st = document.createElement('style');
    st.textContent =
      '.thm{position:relative;z-index:900;font-family:inherit}' +
      '.thm-btn{width:48px;height:48px;border:0;padding:0;cursor:pointer;background:var(--surface-high,#DDE3EA);border-radius:999px;-webkit-tap-highlight-color:transparent;position:relative;display:block;transition:transform .35s cubic-bezier(.34,1.56,.64,1),border-radius .4s cubic-bezier(.34,1.56,.64,1)}' +
      '.thm-btn:hover{border-radius:16px}.thm-btn:active{transform:scale(.9)}.thm-btn svg{display:block;width:100%;height:100%}' +
      '.thm-btn .bg{display:none}.thm-btn .gl{fill:var(--primary,#0B57D0)}' +
      '.thm-btn .glw{position:absolute;inset:0;display:grid;place-items:center}.thm-btn .glw svg{width:22px;height:22px}' +
      '.thm-panel{position:absolute;right:0;top:58px;background:var(--surface-container,#EAF1FB);color:var(--on-surface,#1F1F1F);border:1px solid var(--outline,#C4C7C5);border-radius:24px;padding:12px;display:grid;grid-template-columns:repeat(5,44px);gap:8px;box-shadow:0 8px 28px rgba(0,0,0,.18);transform-origin:right top;transform:scale(.6);opacity:0;pointer-events:none;transition:transform .35s cubic-bezier(.34,1.56,.64,1),opacity .2s}' +
      '.thm.open .thm-panel{transform:none;opacity:1;pointer-events:auto}' +
      '.thm-sw{width:44px;height:44px;border:0;padding:0;background:none;cursor:pointer;position:relative;-webkit-tap-highlight-color:transparent;transition:transform .3s cubic-bezier(.34,1.56,.64,1)}' +
      '.thm-sw:active{transform:scale(.88)}.thm-sw svg{width:100%;height:100%;display:block}' +
      '.thm-sw .ck{position:absolute;inset:0;display:grid;place-items:center;opacity:0;transform:scale(.4);transition:all .3s cubic-bezier(.34,1.56,.64,1)}' +
      '.thm-sw.on .ck{opacity:1;transform:none}.thm-sw .ck svg{width:20px;height:20px;fill:#fff}' +
      '.thm-sw:focus-visible,.thm-btn:focus-visible{outline:3px solid var(--primary,#0B57D0);outline-offset:2px}.thm-sw:focus-visible{border-radius:50%}' +
      '@media (prefers-reduced-motion:reduce){.thm *{transition:none!important}}';
    document.head.appendChild(st);
    var box = document.createElement('div'); box.className = 'thm';
    var btnShape = OPTS[7][2];
    var sws = OPTS.map(function (o, i) {
      var col = o[1] == null ? '#0B57D0' : 'hsl(' + o[1] + ' 85% 42%)';
      return '<button type="button" class="thm-sw" data-i="' + i + '" aria-label="' + o[0] + '" title="' + o[0] + '"><svg viewBox="0 0 100 100" aria-hidden="true"><path fill="' + col + '" d="' + o[2] + '"/></svg><span class="ck"><svg viewBox="0 0 24 24"><path d="' + CHK + '"/></svg></span></button>';
    }).join('');
    box.innerHTML = '<div class="thm-panel" role="group" aria-label="Theme colour">' + sws + '</div>' +
      '<button type="button" class="thm-btn" aria-label="Change theme colour" aria-expanded="false"><svg viewBox="0 0 100 100" aria-hidden="true"><path class="bg" d="' + btnShape + '"/></svg><span class="glw"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="gl" d="' + PAL + '"/></svg></span></button>';
    (document.querySelector('.thm-slot') || document.body).appendChild(box);
    var btn = box.querySelector('.thm-btn'), items = box.querySelectorAll('.thm-sw');
    function mark() { items.forEach(function (b) { var o = OPTS[+b.dataset.i]; b.classList.toggle('on', (o[1] == null && cur == null) || o[1] === cur); }); }
    mark();
    btn.addEventListener('click', function (e) {
      e.stopPropagation(); var o = box.classList.toggle('open'); btn.setAttribute('aria-expanded', o);
      if (o) { // keep the panel inside the screen on narrow phones
        var pn = box.querySelector('.thm-panel'); pn.style.right = '0px';
        var left = box.getBoundingClientRect().right - pn.offsetWidth, sh = Math.max(0, 8 - left);
        pn.style.right = (-sh) + 'px';
      }
    });
    box.addEventListener('click', function (e) {
      var b = e.target.closest('.thm-sw'); if (!b) return;
      var o = OPTS[+b.dataset.i]; cur = o[1];
      try { cur == null ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, String(cur)); } catch (err) {}
      var bt = btn.getBoundingClientRect(), cx = bt.left + bt.width / 2, cy = bt.top + bt.height / 2;
      function go() { apply(cur); mark(); }
      if (busy) { try { busy(); } catch (e2) {} busy = null; }
      if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return go();
      // the new theme grows out of the colour button in the shape of the chosen swatch, with a rim in the chosen colour on its edge (View Transitions)
      var col = o[1] == null ? '#0B57D0' : 'hsl(' + o[1] + ' 85% 42%)';
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path fill="#000" d="' + o[2] + '"/></svg>';
      var u = 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
      var vs = document.createElement('style');
      vs.textContent = '::view-transition-group(skrtrim),::view-transition-image-pair(skrtrim),::view-transition-new(skrtrim),::view-transition-group(skrtrim2),::view-transition-image-pair(skrtrim2),::view-transition-new(skrtrim2){animation:none}::view-transition-old(skrtrim),::view-transition-old(skrtrim2){display:none}' +
        '::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}' +
        '::view-transition-new(root){-webkit-mask-image:' + u + ';mask-image:' + u + ';-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;-webkit-mask-size:0 0;mask-size:0 0}';
      document.head.appendChild(vs);
      var rim = document.createElement('div');
      var rimCss = function (nm, bg, z) { return 'position:fixed;inset:0;z-index:' + z + ';pointer-events:none;view-transition-name:' + nm + ';background:' + bg + ';-webkit-mask-image:' + u + ',' + u + ';mask-image:' + u + ',' + u + ';-webkit-mask-repeat:no-repeat,no-repeat;mask-repeat:no-repeat,no-repeat;-webkit-mask-composite:xor;mask-composite:exclude;-webkit-mask-size:0 0,0 0;mask-size:0 0,0 0' };
      rim.style.cssText = rimCss('skrtrim', col, 2147483000);
      document.body.appendChild(rim);
      var tint = o[1] == null ? 'rgba(11,87,208,.34)' : 'hsl(' + o[1] + ' 85% 52% / .34)';
      var rim2 = document.createElement('div');
      rim2.style.cssText = rimCss('skrtrim2', tint, 2147482999);
      document.body.appendChild(rim2);
      var vt = document.startViewTransition(go);
      busy = function () { vt.skipTransition(); };
      vt.ready.then(function () {
        var d = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy)), S = d * 2.7, R = S + 90, h = S / 2, rh = R / 2, P = cx + 'px ' + cy + 'px';
        var opt = { duration: 1150, easing: 'cubic-bezier(.45,.1,.25,1)', fill: 'forwards' };
        document.documentElement.animate({
          webkitMaskSize: ['0px 0px', S + 'px ' + S + 'px'], maskSize: ['0px 0px', S + 'px ' + S + 'px'],
          webkitMaskPosition: [P, (cx - h) + 'px ' + (cy - h) + 'px'], maskPosition: [P, (cx - h) + 'px ' + (cy - h) + 'px']
        }, Object.assign({ pseudoElement: '::view-transition-new(root)' }, opt));
        rim.animate({
          webkitMaskSize: ['0px 0px,0px 0px', R + 'px ' + R + 'px,' + S + 'px ' + S + 'px'], maskSize: ['0px 0px,0px 0px', R + 'px ' + R + 'px,' + S + 'px ' + S + 'px'],
          webkitMaskPosition: [P + ',' + P, (cx - rh) + 'px ' + (cy - rh) + 'px,' + (cx - h) + 'px ' + (cy - h) + 'px'], maskPosition: [P + ',' + P, (cx - rh) + 'px ' + (cy - rh) + 'px,' + (cx - h) + 'px ' + (cy - h) + 'px']
        }, opt);
        var R2 = S + 240, rh2 = R2 / 2;
        rim2.animate({
          webkitMaskSize: ['0px 0px,0px 0px', R2 + 'px ' + R2 + 'px,' + S + 'px ' + S + 'px'], maskSize: ['0px 0px,0px 0px', R2 + 'px ' + R2 + 'px,' + S + 'px ' + S + 'px'],
          webkitMaskPosition: [P + ',' + P, (cx - rh2) + 'px ' + (cy - rh2) + 'px,' + (cx - h) + 'px ' + (cy - h) + 'px'], maskPosition: [P + ',' + P, (cx - rh2) + 'px ' + (cy - rh2) + 'px,' + (cx - h) + 'px ' + (cy - h) + 'px']
        }, opt);
      }).catch(function () {});
      var fin = function () { vs.remove(); rim.remove(); rim2.remove(); busy = null; };
      vt.finished.then(fin, fin);
    });
    document.addEventListener('click', function (e) { if (!box.contains(e.target)) { box.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });
    addEventListener('keydown', function (e) { if (e.key === 'Escape') box.classList.remove('open'); });
  }
  if (document.body) ui(); else document.addEventListener('DOMContentLoaded', ui);
})();

;

/* Account chip: "Log in" when signed out, your avatar when signed in. Display only: the real checks happen on the server. */
(function () {
  if (/\/account(\.html)?$/.test(location.pathname)) return;
  var REF = 'agorksddnpwhysojsmtu', COOKIE = "M50 0.5154C52.56129 0.5154 55.12257 1.54619 57.00088 3.60779C59.49293 6.343 63.34969 7.37642 66.87547 6.25367C72.19039 4.5612 77.80961 7.80546 79.00135 13.25456C79.79192 16.86934 82.61526 19.69269 86.23005 20.48325C91.67914 21.67499 94.9234 27.29422 93.23093 32.60914C92.10819 36.13492 93.1416 39.99168 95.87682 42.48372C100 46.24034 100 52.72886 95.87682 56.48548C93.1416 58.97753 92.10819 62.83429 93.23093 66.36007C94.9234 71.67499 91.67914 77.29422 86.23005 78.48595C82.61526 79.27652 79.79192 82.09986 79.00135 85.71465C77.80961 91.16374 72.19039 94.408 66.87547 92.71553C63.34969 91.59279 59.49293 92.6262 57.00088 95.36142C53.24426 99.4846 46.75574 99.4846 42.99912 95.36142C40.50707 92.6262 36.65031 91.59279 33.12453 92.71553C27.80961 94.408 22.19039 91.16374 20.99865 85.71465C20.20808 82.09986 17.38474 79.27652 13.76995 78.48595C8.32086 77.29422 5.0766 71.67499 6.76907 66.36007C7.89181 62.83429 6.8584 58.97753 4.12318 56.48548C0 52.72886 0 46.24034 4.12318 42.48372C6.8584 39.99168 7.89181 36.13492 6.76907 32.60914C5.0766 27.29422 8.32086 21.67499 13.76995 20.48325C17.38474 19.69269 20.20808 16.86934 20.99865 13.25456C22.19039 7.80546 27.80961 4.5612 33.12453 6.25367C36.65031 7.37642 40.50707 6.343 42.99912 3.60779C44.87743 1.54619 47.43871 0.5154 50 0.5154Z", USER = "M12 4a4 4 0 0 1 4 4 4 4 0 0 1-4 4 4 4 0 0 1-4-4 4 4 0 0 1 4-4m0 10c4.42 0 8 1.79 8 4v2H4v-2c0-2.21 3.58-4 8-4";
  var st = document.createElement('style');
  st.textContent = '.acc-chip{display:inline-flex;align-items:center;gap:8px;height:48px;border-radius:999px;text-decoration:none;font:700 .92rem/1 "Google Sans Flex","Readex Pro",system-ui,sans-serif;font-variation-settings:"ROND" 100;color:var(--on-primary,var(--ac-fg));background:var(--primary,#0B57D0);padding:0 20px 0 16px;order:2;white-space:nowrap;-webkit-tap-highlight-color:transparent;transition:border-radius .4s cubic-bezier(.34,1.56,.64,1),transform .3s cubic-bezier(.34,1.56,.64,1)}' +
    '.acc-chip:hover{border-radius:16px}.acc-chip:active{transform:scale(.94)}.acc-chip:focus-visible{outline:3px solid var(--primary,#0B57D0);outline-offset:2px}' +
    '.acc-chip .bdg{width:18px;height:18px;margin-left:6px;vertical-align:-4px;flex:none}' +
    '.acc-chip svg.g{width:20px;height:20px;fill:currentColor;flex:none}' +
    '.acc-chip.in{padding:0;width:48px;justify-content:center;background:none}.acc-chip.in .av{position:relative;width:48px;height:48px;display:block}.acc-chip.in .av svg{position:absolute;inset:0;width:100%;height:100%}.acc-chip.in .av b{position:absolute;inset:0;display:grid;place-items:center;color:#fff;font-weight:800;font-size:1.1rem;text-transform:uppercase}' +
    '.acc-chip.in .nm{display:none}@media (min-width:600px){.acc-chip.in{width:auto;padding:0 18px 0 0;background:var(--primary,#0B57D0);color:var(--on-primary,var(--ac-fg))}.acc-chip.in .nm{display:block;max-width:140px;overflow:hidden;text-overflow:ellipsis}}' +
    '.acc-chip{--ac-fg:#fff}@media (prefers-color-scheme:dark){.acc-chip{--ac-fg:#062E6F}}.thm-slot{gap:8px}.thm-slot .thm{order:1}' +
    '.thm-slot{gap:4px}.thm-slot .thm-btn{border-radius:24px 8px 8px 24px}.thm-slot .thm-btn:hover{border-radius:24px 14px 14px 24px}.thm-slot .acc-chip,.thm-slot .acc-chip:hover{border-radius:8px 24px 24px 8px}.thm-slot .acc-chip:hover{border-radius:14px 24px 24px 14px}@media (min-width:0px){.thm-slot .acc-chip.in{width:auto;padding:0 16px 0 6px;background:var(--primary,#0B57D0);color:var(--on-primary,var(--ac-fg));gap:8px}.thm-slot .acc-chip.in .av{width:36px;height:36px}.thm-slot .acc-chip.in .av b{font-size:.95rem}.thm-slot .acc-chip.in .nm{display:block;max-width:110px;overflow:hidden;text-overflow:ellipsis}}';
  document.head.appendChild(st);
  function signedIn() {
    try { var raw = localStorage.getItem('sb-' + REF + '-auth-token'); if (!raw) return null; var s = JSON.parse(raw); return s && s.access_token ? s : null; } catch (e) { return null; }
  }
  function build() {
    var slot = document.querySelector('.thm-slot'); if (!slot) return;
    var old = slot.querySelector('.acc-chip'); if (old) old.remove();
    var a = document.createElement('a'), s = signedIn(), next = encodeURIComponent((location.pathname.split('/').pop() || 'index.html') + location.search);
    a.className = 'acc-chip'; a.href = 'account.html' + (s ? '' : '?next=' + next);
    if (s) {
      var p = {}; try { p = JSON.parse(localStorage.getItem('skrt_profile') || '{}'); } catch (e) {}
      var u = (p.u || (s.user && s.user.user_metadata && s.user.user_metadata.username) || 'me').toString();
      a.classList.add('in'); a.setAttribute('aria-label', 'Your account: ' + u);
      var esc = function (t) { return t.replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
      var BDG = {bug_hunter:['Bug hunter','#EA4335','M20 8h-2.81c-.45-.78-1.07-1.45-1.82-1.96L17 4.41 15.59 3l-2.17 2.17C12.96 5.06 12.49 5 12 5s-.96.06-1.41.17L8.41 3 7 4.41l1.62 1.63C7.88 6.55 7.26 7.22 6.81 8H4v2h2.09c-.05.33-.09.66-.09 1v1H4v2h2v1c0 .34.04.67.09 1H4v2h2.81c1.04 1.79 2.97 3 5.19 3s4.15-1.21 5.19-3H20v-2h-2.09c.05-.33.09-.66.09-1v-1h2v-2h-2v-1c0-.34-.04-.67-.09-1H20V8zm-6 8h-4v-2h4v2zm0-4h-4v-2h4v2z'],supporter:['Supporter','#2E9E4F','M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z'],early:['Early member','#F9AB00','M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z'],secret:['Secret finder','#E91E8C','M19 3H5L2 9l10 12L22 9l-3-6zM9.62 8l1.5-3h1.76l1.5 3H9.62zM11 10v6.68L5.44 10H11zm2 0h5.56L13 16.68V10zm6.26-2h-2.65l-1.5-3h2.65l1.5 3zM6.24 5h2.65l-1.5 3H4.74l1.5-3z'],complete:['All set','#1A73E8','M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z'],popular:['Popular','#A142F4','M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z']}, bd = '';
      (Array.isArray(p.b) ? p.b : []).slice(0, 3).forEach(function (k) { if (BDG[k]) bd += '<svg class="bdg" viewBox="0 0 100 100" role="img" aria-label="' + BDG[k][0] + '"><title>' + BDG[k][0] + '</title><path fill="' + BDG[k][1] + '" d="' + COOKIE + '"/><g transform="translate(27 27) scale(1.9)"><path fill="#fff" d="' + BDG[k][2] + '"/></g></svg>'; });
      var dd = (p.d && /^[MmLlHhVvCcSsQqTtAaZz0-9 .,\-eE]+$/.test(p.d)) ? p.d : COOKIE, hh = (+p.h || 217), im = (typeof p.i === 'string' && /^https:\/\/skrt7-upload\.xdbronah\.workers\.dev\/a\/[0-9a-f-]{36}\.jpg\?v=\d+$/.test(p.i)) ? p.i : '';
      a.innerHTML = '<span class="av">' + (im ? '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="acClip"><path d="' + dd + '"/></clipPath></defs><path fill="hsl(' + hh + ' 80% 42%)" d="' + dd + '"/><image href="' + im + '" width="100" height="100" preserveAspectRatio="xMidYMid slice" clip-path="url(#acClip)"/></svg>' : '<svg viewBox="0 0 100 100" aria-hidden="true"><path fill="hsl(' + hh + ' 80% 42%)" d="' + dd + '"/></svg><b>' + esc(u.charAt(0)) + '</b>') + '</span><span class="nm">' + esc(u) + bd + '</span>';
    } else {
      a.setAttribute('aria-label', 'Log in');
      a.innerHTML = '<svg class="g" viewBox="0 0 24 24" aria-hidden="true"><path d="' + USER + '"/></svg><span>Log in</span>';
    }
    slot.insertBefore(a, slot.firstChild);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
  addEventListener('storage', build); addEventListener('pageshow', function (e) { if (e.persisted) build(); });
})();

;

    (function () {
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const COOKIE = 'M50 0.5154C52.56129 0.5154 55.12257 1.54619 57.00088 3.60779C59.49293 6.343 63.34969 7.37642 66.87547 6.25367C72.19039 4.5612 77.80961 7.80546 79.00135 13.25456C79.79192 16.86934 82.61526 19.69269 86.23005 20.48325C91.67914 21.67499 94.9234 27.29422 93.23093 32.60914C92.10819 36.13492 93.1416 39.99168 95.87682 42.48372C100 46.24034 100 52.72886 95.87682 56.48548C93.1416 58.97753 92.10819 62.83429 93.23093 66.36007C94.9234 71.67499 91.67914 77.29422 86.23005 78.48595C82.61526 79.27652 79.79192 82.09986 79.00135 85.71465C77.80961 91.16374 72.19039 94.408 66.87547 92.71553C63.34969 91.59279 59.49293 92.6262 57.00088 95.36142C53.24426 99.4846 46.75574 99.4846 42.99912 95.36142C40.50707 92.6262 36.65031 91.59279 33.12453 92.71553C27.80961 94.408 22.19039 91.16374 20.99865 85.71465C20.20808 82.09986 17.38474 79.27652 13.76995 78.48595C8.32086 77.29422 5.0766 71.67499 6.76907 66.36007C7.89181 62.83429 6.8584 58.97753 4.12318 56.48548C0 52.72886 0 46.24034 4.12318 42.48372C6.8584 39.99168 7.89181 36.13492 6.76907 32.60914C5.0766 27.29422 8.32086 21.67499 13.76995 20.48325C17.38474 19.69269 20.20808 16.86934 20.99865 13.25456C22.19039 7.80546 27.80961 4.5612 33.12453 6.25367C36.65031 7.37642 40.50707 6.343 42.99912 3.60779C44.87743 1.54619 47.43871 0.5154 50 0.5154Z';
      const NS = 'http://www.w3.org/2000/svg';
      const DISCORD = 'https://discord.gg/Vk8WJhpQW4';
      // ---- add new bots here ----
      const BOTS = [{
        name: 'SKRT7 Music Bot', logo: 'media/skrt7-music-avatar.webp', shot: 'media/music-player.webp', shotCap: 'The now-playing panel, with cover art, progress bar and buttons.',
        tag: 'Premium sound, nonstop vibes. Play from YouTube, YouTube Music and SoundCloud, with filters, favourites and a guessing game.',
        chips: ['Music', '24/7 mode', 'Arabic + English', 'Slash and ! commands'],
        invite: 'https://discord.com/oauth2/authorize?client_id=1412401548599758958',
        support: DISCORD,
        features: [
          ['play', 'sky', 'Playback', ['Play by name or link with <code>!p</code>. It searches YouTube, then YouTube Music, then SoundCloud until it finds the track.', 'Queue view with <code>!q</code>.', 'Random tracks with <code>!r</code> or <code>!r rap</code>: 10 songs of a random or chosen style.', 'Ready playlists with <code>!pl</code>: Khaleeji, Moroccan, Arabic, Rap, Chill, Funk, Pop, Gaming.']],
          ['tune', 'warm', 'Control panel', ['Gold card with cover art, artist and who requested the song.', 'Progress bar that updates every 5 seconds; the side line takes the colour of the cover.', 'Buttons: shuffle, previous, pause, skip, loop (song or queue), volume, queue, stop.', 'Heart to save a song, lyrics button and quick playlists. Custom drawn icons, no emoji.']],
          ['eq', 'lilac', 'Filters', ['Bass Boost, Nightcore, Slowed, 8D and Karaoke.', 'Each filter has its own icon and a one-line description.']],
          ['loop', 'mint', '24/7 mode', ['<code>!247</code> pins the bot in a voice channel (owner only).', 'Keeps playing random songs when the queue ends, and your requests always go first.', '<code>!st</code> silences it; <code>!p</code> or <code>!r</code> brings it back.', 'Rejoins the channel after a restart.']],
          ['shield', 'rose', 'Permissions', ['DJ role with <code>!dj @role</code> (owner): only DJs control pause, volume and filters.', 'Vote skip needs half of the people in the channel. The requester and DJs skip instantly.', '24/7 and disconnecting the bot while pinned are owner only.']],
          ['heart', 'sky', 'Extras', ['Favourites: <code>!save</code> <code>!fav</code> <code>!favs</code> <code>!unfav 2</code>, up to 50 songs each.', 'Guess the song game: <code>!g</code> or <code>!g 10</code>, with points and a leaderboard (<code>!top</code>). Accepts Arabic and English answers.', 'Lyrics: <code>!ly</code> opens a Genius search button.', 'Voice channel status: "Now playing: ..." with a random emoji from your server.']],
          ['style', 'lilac', 'Name style', ['Owner command <code>!style</code> changes how the bot name looks in the server: a gold gradient with a different font.', '<code>!style 12</code> tries font number 12, so you can browse the fonts until one fits the server.', '<code>!style off</code> puts the normal name back.']]
        ],
        cmds: [['!p !r !pl !q', 'Play, random, playlists, queue'], ['!pa !s !st !v !l', 'Pause, skip, stop, volume, leave'], ['!save !fav !favs !unfav !ly', 'Favourites and lyrics'], ['!g !top', 'Guess the song and leaderboard'], ['!247 !dj', 'Owner: 24/7 mode and DJ role'], ['!style', 'Owner: change the bot name style'], ['!h', 'Help'], ['/play /random /queue /help', 'Slash commands']]
      }];
      const ICON = {
        style: 'M19 9l1.25-2.75L23 5l-2.75-1.25L19 1l-1.25 2.75L15 5l2.75 1.25L19 9zm-7.5.5L9 4 6.5 9.5 1 12l5.5 2.5L9 20l2.5-5.5L17 12l-5.5-2.5zM19 15l-1.25 2.75L15 19l2.75 1.25L19 23l1.25-2.75L23 19l-2.75-1.25L19 15z',
        play: 'M8 5v14l11-7z',
        tune: 'M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 14v2h8v-2h-8zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z',
        eq: 'M7 18h2V6H7v12zm4 4h2V2h-2v20zm-8-8h2v-4H3v4zm12 4h2V6h-2v12zm4-8v4h2v-4h-2z',
        loop: 'M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z',
        shield: 'M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z',
        heart: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z'
      };
      const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
      function mkSvg(path, vb, cls) { const s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'); s.setAttribute('viewBox', vb); s.setAttribute('aria-hidden', 'true'); if (cls) s.setAttribute('class', cls); p.setAttribute('d', path); s.append(p); return s; }
      // feature text only contains <code>..</code> written above; turn it into real nodes without innerHTML
      function rich(li, str) { str.split(/(<code>.*?<\/code>)/).forEach(function (part) { if (!part) return; const m = part.match(/^<code>(.*)<\/code>$/); if (m) li.append(el('code', '', m[1])); else li.append(document.createTextNode(part)); }); }
      function bot(b) {
        const a = el('article', 'bot');
        const head = el('div', 'bot-head'), lg = el('div', 'bot-logo'), im = el('img'); im.src = b.logo; im.alt = b.name; im.width = 460; im.height = 190; im.onerror = function () { lg.remove(); }; lg.append(im);
        head.append(lg, el('h2', '', b.name), el('p', 'tag-line', b.tag));
        const ch = el('div', 'chips'); b.chips.forEach(c => ch.append(el('span', 'chip', c))); head.append(ch);
        const ac = el('div', 'acts');
        if (b.invite) { const x = el('a', 'bbtn pri'); x.href = b.invite; x.target = '_blank'; x.rel = 'noopener noreferrer'; x.append(mkSvg('M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z', '0 0 24 24'), document.createTextNode('Add to server')); ac.append(x); }
        if (b.support) { const x = el('a', 'bbtn'); x.href = b.support; x.target = '_blank'; x.rel = 'noopener noreferrer'; x.append(mkSvg('M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2z', '0 0 24 24'), document.createTextNode('Support server')); ac.append(x); }
        head.append(ac); a.append(head);
        if (b.shot) { const f = el('figure', 'shot'), i = el('img'); i.src = b.shot; i.alt = b.shotCap; i.loading = 'lazy'; i.width = 720; i.height = 876; f.append(i, el('figcaption', '', b.shotCap)); a.append(f); }
        const g = el('div', 'fgrid');
        b.features.forEach(function (f) {
          const c = el('section', 'feat'); c.style.setProperty('--c', 'var(--c-' + f[1] + ')'); c.style.setProperty('--o', 'var(--o-' + f[1] + ')');
          const ic = el('span', 'fi'); ic.append(mkSvg(COOKIE, '0 0 100 100', 'sh'), mkSvg(ICON[f[0]], '0 0 24 24', 'gl')); c.append(ic, el('h3', '', f[2]));
          const ul = el('ul'); f[3].forEach(t => { const li = el('li'); rich(li, t); ul.append(li); }); c.append(ul); g.append(c);
        });
        a.append(g);
        const d = el('details', 'cmds'); d.append(el('summary', '', 'Commands'));
        b.cmds.forEach(function (r) { const row = el('div', 'cmd'), k = el('div', 'k'); r[0].split(' ').forEach(x => k.append(el('code', '', x))); row.append(k, el('div', 'd', r[1])); d.append(row); });
        a.append(d);
        return a;
      }
      // ---- hero demo: a command gets typed, the bot answers ----
      (function () {
        const demo = document.getElementById('demo'), typed = document.getElementById('dTyped'), botEl = document.getElementById('dBot');
        const K = document.getElementById('dK'), T = document.getElementById('dT'), S2 = document.getElementById('dS');
        const D = [['/play lofi beats', 'Now playing', 'Lofi Beats', 'Chillhop'], ['!r rap', 'Added 10 random tracks', 'Rap hits', 'Queue: 10'], ['!pl khaleeji', 'Playlist loaded', 'Khaleeji', 'Queue: 12'], ['!g', 'Guess the song!', 'Who sings this?', 'Type your answer']];
        let live = true, n = 0;
        function fill(d) { K.textContent = d[1]; T.textContent = d[2]; S2.textContent = d[3]; }
        if (reduce) { typed.textContent = D[0][0]; fill(D[0]); botEl.classList.add('show'); return; }
        if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { live = es[0].isIntersecting; demo.classList.toggle('live', live); }, { threshold: .2 }).observe(demo); else demo.classList.add('live');
        demo.classList.add('live');
        function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
        async function loop() {
          for (;;) {
            if (!live || document.hidden) { await wait(400); continue; }
            const d = D[n++ % D.length]; botEl.classList.remove('show'); typed.textContent = ''; await wait(450);
            for (let i = 1; i <= d[0].length; i++) { typed.textContent = d[0].slice(0, i); await wait(70); }
            await wait(450); fill(d); botEl.classList.add('show'); await wait(3600);
          }
        }
        loop();
      })();
      const box = document.getElementById('bots'); BOTS.forEach(b => box.append(bot(b)));
      const items = document.querySelectorAll('.rv');
      if (reduce || !('IntersectionObserver' in window)) items.forEach(e => e.classList.add('show'));
      else {
        const io = new IntersectionObserver(es => es.forEach(e => {
          if (e.isIntersecting) e.target.classList.add('show');
          else if (e.boundingClientRect.top > 0) e.target.classList.remove('show');
        }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
        items.forEach(e => io.observe(e));
      }

      // scroll-follow wavy line
      const svg = document.getElementById('wave'), base = document.getElementById('waveBase'), prog = document.getElementById('waveProg');
      const endEl = document.getElementById('closing');
      let len = 0, y0 = 0, y1 = 0;
      function build() {
        const w = document.documentElement.clientWidth, h = document.body.offsetHeight, page = document.querySelector('.page');
        const gx = page.getBoundingClientRect().left + parseFloat(getComputedStyle(page).paddingLeft);
        const sw = gx < 30 ? 3.5 : 5, cx = gx / 2, amp = Math.max(2, Math.min(36, gx / 2 - sw / 2 - 3)), step = gx < 30 ? 150 : 300;
        y0 = Math.min(200, h * .15); y1 = Math.max(y0 + 200, endEl.getBoundingClientRect().top + scrollY + 40);
        svg.setAttribute('viewBox', `0 0 ${w} ${h}`); base.style.strokeWidth = prog.style.strokeWidth = sw;
        let d = `M ${cx} ${y0}`, y = y0, px = cx, k = 0;
        while (y < y1 - 1) { const ny = Math.min(y + step, y1), mid = (y + ny) / 2, nx = cx + (k % 2 === 0 ? amp : -amp);
          d += ` C ${px} ${mid}, ${nx} ${mid}, ${nx} ${ny}`; y = ny; px = nx; k++; }
        base.setAttribute('d', d); prog.setAttribute('d', d); len = prog.getTotalLength(); prog.style.strokeDasharray = len; update();
      }
      function update() {
        const sh = document.documentElement.scrollHeight, max = Math.max(1, sh - innerHeight);
        const s = (sh - innerHeight) <= 2 ? 1 : Math.min(1, scrollY / max), tip = scrollY + innerHeight * (.6 + .4 * s);
        prog.style.strokeDashoffset = len * (1 - Math.max(0, Math.min(1, (tip - y0) / (y1 - y0))));
      }
      let tk = false; addEventListener('scroll', () => { if (tk) return; tk = true; requestAnimationFrame(() => { update(); tk = false; }); }, { passive: true });
      addEventListener('resize', build); addEventListener('load', build);
      if (window.ResizeObserver) new ResizeObserver(build).observe(document.body);
      build();

    })();
  