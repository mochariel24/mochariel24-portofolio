document.documentElement.classList.add('js');

(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var svg = document.getElementById('map');
  var centerX = 520;
  var centerY = 300;
  var output = '';

  for (var i = 0; i < 16; i += 1) {
    var base = 26 + i * 24;
    var path = '';

    for (var k = 0; k <= 96; k += 1) {
      var angle = (k / 96) * Math.PI * 2;
      var radius = base * (
        1 +
        0.16 * Math.sin(3 * angle + i * 0.45) +
        0.09 * Math.sin(5 * angle - i * 0.8) +
        0.05 * Math.sin(2 * angle + i)
      );
      path += (k ? 'L' : 'M') +
        (centerX + radius * 1.25 * Math.cos(angle)).toFixed(1) + ' ' +
        (centerY + radius * 0.85 * Math.sin(angle)).toFixed(1);
    }

    output += '<path pathLength="1" style="animation-delay:' + (i * 0.12).toFixed(2) + 's" d="' + path + 'Z"></path>';
  }

  output += '<circle class="ring" cx="' + centerX + '" cy="' + centerY + '" r="6"></circle>';
  output += '<circle class="pin" cx="' + centerX + '" cy="' + centerY + '" r="6"></circle>';
  output += '<text x="' + (centerX + 14) + '" y="' + (centerY + 4) + '">Bandung</text>';
  svg.innerHTML = output;

  var header = document.getElementById('hd');
  var progress = document.getElementById('prog');

  function onScroll() {
    var scrollTop = window.scrollY;
    var scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = 'scaleX(' + (scrollHeight > 0 ? scrollTop / scrollHeight : 0) + ')';
    header.classList.toggle('s', scrollTop > 20);

    if (!reduce) {
      svg.style.transform = 'translateY(' + (scrollTop * 0.18).toFixed(1) + 'px) rotate(' + (scrollTop * 0.012).toFixed(2) + 'deg)';
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function count(element) {
    var target = parseFloat(element.dataset.to);
    var decimals = Number(element.dataset.dec || 0);
    var start = null;

    function animate(timestamp) {
      start = start || timestamp;
      var progressValue = Math.min((timestamp - start) / 1200, 1);
      var eased = 1 - Math.pow(1 - progressValue, 3);
      element.textContent = (target * eased).toFixed(decimals).replace('.', ',');

      if (progressValue < 1) {
        window.requestAnimationFrame(animate);
      }
    }

    window.requestAnimationFrame(animate);
  }

  var revealElements = document.querySelectorAll('.rv');

  if ('IntersectionObserver' in window && !reduce) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          entry.target.querySelectorAll('[data-to]').forEach(count);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    revealElements.forEach(function (element) {
      observer.observe(element);
    });
  } else {
    revealElements.forEach(function (element) {
      element.classList.add('in');
    });
  }

  document.querySelectorAll('.card').forEach(function (card) {
    card.addEventListener('pointermove', function (event) {
      var bounds = card.getBoundingClientRect();
      card.style.setProperty('--mx', (event.clientX - bounds.left) + 'px');
      card.style.setProperty('--my', (event.clientY - bounds.top) + 'px');
    });
  });

  var email = 'mochamadarielmulyadi@gmail.com';
  var copyButton = document.getElementById('copy');

  copyButton.addEventListener('click', function () {
    var copied = function () {
      copyButton.textContent = 'Email tersalin';
      window.setTimeout(function () {
        copyButton.textContent = 'Salin email';
      }, 2000);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(copied, function () {
        copyButton.textContent = 'Salin manual dari teks';
      });
    } else {
      copyButton.textContent = 'Salin manual dari teks';
    }
  });

  document.getElementById('send').addEventListener('click', function () {
    var name = document.getElementById('n').value.trim();
    var subject = document.getElementById('s').value;
    var message = document.getElementById('m').value.trim();
    var body = message + (name ? '\n\n' + name : '');
    window.location.href = 'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  });
}());
