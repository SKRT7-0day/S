// Used by game.html to notice when developer tools are open (a paused worker stops answering).
onmessage = function (e) { debugger; postMessage(e.data); };
