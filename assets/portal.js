(function () {
  "use strict";

  var gridEl = document.getElementById("course-grid");
  var statsEl = document.getElementById("cover-stats");
  var searchEl = document.getElementById("course-search");
  var clearBtn = document.getElementById("search-clear");
  var countEl = document.getElementById("result-count");
  var toggleAllBtn = document.getElementById("toggle-all");
  var emptyEl = document.getElementById("empty-state");
  var bannerEl = document.getElementById("protocol-banner");
  var sharedResourcesEl = document.getElementById("shared-resources");
  var updatedEl = document.getElementById("footer-updated");

  var allCourses = [];
  var allExpanded = false;

  function normalizeText(value) {
    return String(value || "")
      .toLocaleLowerCase("tr-TR")
      .replace(/ğ/g, "g")
      .replace(/ü/g, "u")
      .replace(/ş/g, "s")
      .replace(/ı/g, "i")
      .replace(/ö/g, "o")
      .replace(/ç/g, "c");
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getFallbackData() {
    var el = document.getElementById("courses-fallback");
    if (!el) return null;
    try {
      return JSON.parse(el.textContent);
    } catch (err) {
      return null;
    }
  }

  function showProtocolBanner(message) {
    if (!bannerEl) return;
    bannerEl.innerHTML = message;
    bannerEl.hidden = false;
  }

  function renderStats(courses) {
    if (!statsEl) return;
    var courseCount = courses.length;
    var itemCount = 0;
    var pdfCount = 0;

    courses.forEach(function (course) {
      var items = Array.isArray(course.items) ? course.items : [];
      itemCount += items.length;
      items.forEach(function (item) {
        if (item.pdf) pdfCount += 1;
      });
    });

    statsEl.innerHTML =
      '<span class="stat-chip"><strong>' + courseCount + "</strong> Ders</span>" +
      '<span class="stat-chip"><strong>' + itemCount + "</strong> HTML Not / Fasikül</span>" +
      '<span class="stat-chip"><strong>' + pdfCount + "</strong> Hazır PDF</span>";
  }

  function renderSharedResources(resources) {
    if (!sharedResourcesEl) return;
    if (!Array.isArray(resources) || !resources.length) {
      sharedResourcesEl.hidden = true;
      return;
    }

    var linksHtml = resources
      .map(function (res) {
        var mod = res.kind === "exams" ? " resource-pill--exams" : res.kind === "videos" ? " resource-pill--videos" : "";
        return (
          '<a class="resource-pill' + mod + '" href="' + escapeHtml(res.url) + '" target="_blank" rel="noopener noreferrer">' +
            escapeHtml(res.label) + " ↗" +
          "</a>"
        );
      })
      .join("");

    sharedResourcesEl.innerHTML =
      '<span class="resource-bar-label">Kaynak Arşivleri:</span>' + linksHtml;
    sharedResourcesEl.hidden = false;
  }

  function renderCourses(courses) {
    if (!gridEl) return;
    allCourses = courses;

    if (!courses.length) {
      gridEl.innerHTML = "";
      emptyEl.hidden = false;
      countEl.textContent = "0 ders";
      return;
    }

    var html = courses
      .map(function (course) {
        var accentClass = course.accent === "brown" ? " course-card--brown" : "";
        var items = Array.isArray(course.items) ? course.items : [];
        var tags = Array.isArray(course.tags) ? course.tags : [];
        var pdfCount = items.filter(function (item) {
          return Boolean(item.pdf);
        }).length;

        var courseSearchBlob = normalizeText(
          [
            course.title,
            course.code,
            course.subtitle,
            course.stats,
            tags.join(" ")
          ].join(" ")
        );

        var itemsHtml = items
          .map(function (item) {
            var itemBlob = normalizeText(
              [item.label, item.title, item.description, item.meta, item.id].join(" ")
            );
            var htmlBtn = item.html
              ? '<a class="link-html" href="' + escapeHtml(item.html) + '">HTML</a>'
              : "";
            var pdfBtn = item.pdf
              ? '<a class="link-pdf" href="' + escapeHtml(item.pdf) + '" download>PDF</a>'
              : "";

            return (
              '<li class="item-row" data-search="' + escapeHtml(itemBlob) + '">' +
                '<div class="item-info">' +
                  '<div class="item-label-line">' +
                    '<span class="item-label">' + escapeHtml(item.label || "") + "</span>" +
                    '<span class="item-title">' + escapeHtml(item.title || item.id) + "</span>" +
                  "</div>" +
                  (item.description
                    ? '<p class="item-desc">' + escapeHtml(item.description) + "</p>"
                    : "") +
                "</div>" +
                '<div class="item-links">' + htmlBtn + pdfBtn + "</div>" +
              "</li>"
            );
          })
          .join("");

        var tagsHtml = tags
          .map(function (tag) {
            return "<li>" + escapeHtml(tag) + "</li>";
          })
          .join("");

        var resources = Array.isArray(course.resources) ? course.resources : [];
        var resourcesHtml = resources
          .map(function (res) {
            var kindClass = res.kind === "exams" ? " btn-drive--exams" : "";
            return (
              '<a class="btn-drive' + kindClass + '" href="' + escapeHtml(res.url) + '" target="_blank" rel="noopener noreferrer">' +
                escapeHtml(res.label) + " ↗" +
              "</a>"
            );
          })
          .join("");

        return (
          '<article class="course-card' + accentClass + '" data-course-id="' + escapeHtml(course.id) + '" data-search="' + escapeHtml(courseSearchBlob) + '">' +
            '<div class="course-card-top">' +
              '<span class="course-code">' + escapeHtml(course.code || "") + "</span>" +
              '<span class="course-badge">' + escapeHtml(course.badge || (items.length + " içerik")) + "</span>" +
            "</div>" +
            '<h2 class="course-title">' + escapeHtml(course.title) + "</h2>" +
            '<p class="course-subtitle">' + escapeHtml(course.subtitle || "") + "</p>" +
            (tagsHtml ? '<ul class="topic-chips">' + tagsHtml + "</ul>" : "") +
            '<div class="course-actions">' +
              '<span class="course-meta">' + escapeHtml(course.stats || (items.length + " not")) + " · " + pdfCount + " PDF</span>" +
              '<div class="course-action-buttons">' +
                resourcesHtml +
                '<a class="btn-open" href="' + escapeHtml(course.path) + '">Ders Notlarını Aç →</a>' +
              "</div>" +
            "</div>" +
            '<details class="item-details">' +
              '<summary class="item-details-summary">Not ve PDF Listesi (' + items.length + " içerik)</summary>" +
              '<ul class="item-list">' + itemsHtml + "</ul>" +
            "</details>" +
          "</article>"
        );
      })
      .join("");

    gridEl.innerHTML = html;
    applyFilter();
  }

  function applyFilter() {
    if (!gridEl) return;
    var query = normalizeText(searchEl ? searchEl.value.trim() : "");
    if (clearBtn) clearBtn.hidden = query.length === 0;

    var cards = gridEl.querySelectorAll(".course-card");
    var visibleCourses = 0;
    var visibleItems = 0;

    cards.forEach(function (card) {
      var courseBlob = card.getAttribute("data-search") || "";
      var courseMatches = !query || courseBlob.indexOf(query) !== -1;
      var rows = card.querySelectorAll(".item-row");
      var details = card.querySelector(".item-details");
      var matchingRows = 0;

      rows.forEach(function (row) {
        var rowBlob = row.getAttribute("data-search") || "";
        var showRow = !query || courseMatches || rowBlob.indexOf(query) !== -1;
        row.classList.toggle("is-hidden", !showRow);
        if (showRow) {
          matchingRows += 1;
          visibleItems += 1;
        }
      });

      var showCard = !query || courseMatches || matchingRows > 0;
      card.hidden = !showCard;

      if (showCard) {
        visibleCourses += 1;
        if (details) {
          if (query && matchingRows > 0 && !courseMatches) {
            details.open = true;
          } else if (!query) {
            details.open = allExpanded;
          }
        }
      }
    });

    if (emptyEl) {
      emptyEl.hidden = visibleCourses > 0;
    }

    if (countEl) {
      if (!query) {
        countEl.textContent = allCourses.length + " ders · " + visibleItems + " içerik";
      } else {
        countEl.textContent = visibleCourses + " ders · " + visibleItems + " eşleşme";
      }
    }
  }

  function bindEvents() {
    if (searchEl) {
      searchEl.addEventListener("input", applyFilter);
    }

    if (clearBtn && searchEl) {
      clearBtn.addEventListener("click", function () {
        searchEl.value = "";
        searchEl.focus();
        applyFilter();
      });
    }

    if (toggleAllBtn) {
      toggleAllBtn.addEventListener("click", function () {
        allExpanded = !allExpanded;
        var detailsList = gridEl.querySelectorAll(".item-details");
        detailsList.forEach(function (details) {
          details.open = allExpanded;
        });
        toggleAllBtn.textContent = allExpanded ? "Listeleri Daralt" : "Tüm Listeleri Aç";
      });
    }
  }

  function applyData(data) {
    var courses = data && Array.isArray(data.courses) ? data.courses : [];
    if (updatedEl && data && data.updatedAt) {
      updatedEl.textContent = "Son güncelleme: " + data.updatedAt;
    }
    renderSharedResources(data && data.sharedResources ? data.sharedResources : []);
    renderStats(courses);
    renderCourses(courses);
  }

  function init() {
    bindEvents();

    if (window.location.protocol === "file:") {
      showProtocolBanner(
        "<strong>Yerel dosya modundasınız (file://).</strong> Tarayıcı güvenlik kısıtı nedeniyle " +
        "<code>data/courses.json</code> doğrudan okunamadı; yerleşik yedek liste gösteriliyor. " +
        "Canlı katalog ve en iyi deneyim için bu klasörde <code>python -m http.server</code> çalıştırıp " +
        "<code>http://localhost:8000</code> adresini açın."
      );
      var fallbackOnly = getFallbackData();
      if (fallbackOnly) applyData(fallbackOnly);
      return;
    }

    fetch("data/courses.json", { cache: "no-cache" })
      .then(function (response) {
        if (!response.ok) {
          throw new Error("HTTP " + response.status);
        }
        return response.json();
      })
      .then(function (data) {
        applyData(data);
      })
      .catch(function () {
        var fallback = getFallbackData();
        if (fallback) {
          showProtocolBanner(
            "<strong>Not:</strong> <code>data/courses.json</code> yüklenemedi, yerleşik yedek katalog gösteriliyor."
          );
          applyData(fallback);
        } else if (gridEl) {
          gridEl.innerHTML = "";
          if (emptyEl) emptyEl.hidden = false;
        }
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
