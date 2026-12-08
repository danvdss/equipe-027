const QuickExam = (() => {
  // Preferences contain catalog keys only. A new session starts empty.
  const favorites = new Set(),
    counts = new Map(),
    recent = [],
    sets = new Map();
  window.addEventListener("equipe027:new-encounter", () => {
    favorites.clear();
    counts.clear();
    recent.length = 0;
    sets.clear();
  });
  function button(text, action) {
    const el = document.createElement("button");
    el.type = "button";
    el.textContent = text;
    el.onclick = action;
    return el;
  }
  function mount(form, rows) {
    const container = form.querySelector("#lab-evaluation-fields");
    const root = document.createElement("section");
    root.id = "quickexam";
    root.className = "panel";
    root.innerHTML = `<h2>Entrada rápida de exames</h2>
      <label>Exame ou exame e resultado<input id="qe-search" role="combobox" aria-autocomplete="list" aria-controls="qe-options" aria-expanded="false" placeholder="Ex.: glicada 7,2" autocomplete="off"></label>
      <div id="qe-options" role="listbox" aria-label="Exames encontrados" hidden></div>
      <div id="qe-entry" hidden></div><p role="status" class="privacy"></p>
      <div class="qe-actions" id="qe-actions"></div><p class="privacy">Setas para escolher · Enter para confirmar · Esc para cancelar · Alt + Q para buscar · Ctrl + Enter para revisar</p>
      <details><summary>Favoritos, recentes e conjuntos</summary><div id="qe-shortcuts"></div></details>
      <h3 id="qe-count"></h3><div id="qe-records"></div>`;
    container.prepend(root);
    const get = (selector) => root.querySelector(selector);
    const search = get("#qe-search"),
      list = get("#qe-options"),
      editor = get("#qe-entry");
    const status = get('[role="status"]'),
      metaField = form.elements.labRecordMeta;
    const meta = JSON.parse(metaField.value || "{}");
    let sequence = Math.max(
      0,
      ...Object.values(meta).map((data) => data.order || 0),
    );
    function stamp(key, details) {
      meta[key] = { ...details, order: meta[key]?.order ?? ++sequence };
    }
    const groups = { EAS: "urine", EPF: "epf" };
    const entries = QuickExamSearch.index([
      ...rows,
      { key: "Hemograma", title: "Hemograma completo", group: "Hematologia" },
      { key: "EAS", title: "Sumário de urina", group: "Urina" },
      { key: "EPF", title: "Parasitológico de fezes", group: "Fezes" },
    ]);
    const catalog = new Map(entries.map((e) => [e.key, e]));
    let hits = [],
      active = -1,
      inline,
      selected,
      controls,
      queue = [],
      undo,
      editingExtra;
    const dirty = () =>
      metaField.dispatchEvent(new Event("input", { bubbles: true }));
    const writeMeta = () => {
      metaField.value = Object.keys(meta).length ? JSON.stringify(meta) : "";
    };
    const say = (text, state = "info") => {
      status.textContent = text;
      if(text) status.dataset.state = state;
      else delete status.dataset.state;
    };
    let touchAction = false;
    root.addEventListener("pointerdown", (e) => {
      touchAction = e.pointerType === "touch";
    });
    root.addEventListener(
      "keydown",
      () => {
        touchAction = false;
      },
      true,
    );
    const focusSearch = () => {
      if (!touchAction) search.focus();
    };
    const displayDate = (date) => date?.split("-").reverse().join("/");
    function fields(entry) {
      if (entry.field) return [entry.field];
      return [...form.querySelectorAll('[name^="' + groups[entry.key] + '"]')];
    }
    function recorded(entry) {
      return (
        entry.key !== "Hemograma" && fields(entry).some((el) => el.value.trim())
      );
    }
    function closeList() {
      active = -1;
      hits = [];
      list.replaceChildren();
      list.hidden = true;
      search.setAttribute("aria-expanded", "false");
      search.removeAttribute("aria-activedescendant");
    }
    function split(entry, text) {
      const match = text.match(
        /^([<>≤≥]=?\s*)?([+-]?\d+(?:[.,]\d+)?)(?:\s*(%|[\p{L}µμ/][\p{L}\dµμ/%^.²³,-]*))?$/u,
      );
      if (!match) return { value: text, unit: "", structured: !!entry.field };
      const unit = match[3] || entry.unit?.value || "";
      return {
        value: (match[1] || "") + match[2],
        unit,
        structured: !!(
          match[3] &&
          entry.unit?.value &&
          match[3] !== entry.unit.value
        ),
      };
    }
    function highlight(index) {
      active = index;
      [...list.children].forEach((el, i) =>
        el.setAttribute("aria-selected", String(i === active)),
      );
      const option = list.children[active];
      if (option) {
        search.setAttribute("aria-activedescendant", option.id);
        if (list.scrollHeight > list.clientHeight)
          list.scrollTop = Math.max(
            0,
            option.offsetTop -
              list.firstElementChild.offsetTop -
              list.clientHeight +
              option.offsetHeight,
          );
      } else search.removeAttribute("aria-activedescendant");
    }
    function suggest() {
      closeList();
      const parsed = QuickExamSearch.parse(
        entries,
        search.value,
        Object.fromEntries(counts),
      );
      hits = parsed.hits.slice(0, 7);
      inline = parsed.value;
      for (const [i, { entry }] of hits.entries()) {
        const preview = inline && split(entry, inline);
        const label =
          entry.title + (entry.title !== entry.key ? " · " + entry.key : "");
        const option = button(
          label +
            (preview
              ? " — " + [preview.value, preview.unit].filter(Boolean).join(" ")
              : ""),
          () => choose(i),
        );
        option.id = "qe-option-" + i;
        option.tabIndex = -1;
        option.setAttribute("role", "option");
        list.append(option);
      }
      list.hidden = !hits.length;
      search.setAttribute("aria-expanded", String(!!hits.length));
      const unique = hits.length && (!hits[1] || hits[0].rank < hits[1].rank);
      if (hits.length) highlight(unique ? 0 : -1);
      say(
        hits.length
          ? unique
            ? ""
            : "Escolha um exame com as setas."
          : search.value
            ? "Nenhuma correspondência. Refine a busca ou use as categorias."
            : "",
      );
    }
    function reset() {
      closeList();
      selected = undefined;
      editingExtra = undefined;
      controls = undefined;
      search.value = "";
      editor.replaceChildren();
      editor.hidden = true;
      search.disabled = false;
      lockEntry(false);
    }
    function input(label, value = "", type = "text") {
      const el = document.createElement("input");
      el.type = type;
      el.value = value;
      return labeled(label, el);
    }
    function labeled(label, el) {
      const wrapper = document.createElement("label");
      wrapper.textContent = label;
      wrapper.append(el);
      editor.append(wrapper);
      return el;
    }
    function advance() {
      reset();
      if (queue.length) start(catalog.get(queue.shift()));
      else focusSearch();
    }
    function lockEntry(active) {
      for (const el of root.querySelectorAll(
        "#qe-records button,#qe-shortcuts button,#qe-actions button:first-child",
      ))
        el.disabled = active || (el === undoButton && !undo);
    }
    function extraRows() {
      return [...form.querySelectorAll("#extras .lab-row")].map((row) => {
        const [name, value, unit, date, note] = row.querySelectorAll("input");
        return { row, name, value, unit, date, note };
      });
    }
    function start(
      entry,
      raw,
      editing = false,
      extra = null,
      newCollection = false,
    ) {
      closeList();
      editor.replaceChildren();
      editor.hidden = false;
      search.disabled = true;
      selected = entry;
      editingExtra = extra;
      controls = {
        extraBefore:
          extra &&
          [...extra.row.querySelectorAll("input")].map((el) => el.value),
      };
      say("");
      lockEntry(true);
      if (entry.key === "Hemograma") {
        if (raw !== undefined) {
          reset();
          search.value = "hemograma " + raw;
          say("Escolha Hemograma completo e informe cada componente.");
          focusSearch();
          return;
        }
        queue = entries
          .filter((e) => e.group === "Hemograma")
          .map((e) => e.key)
          .concat(queue);
        advance();
        return;
      }
      const duplicate =
        recorded(entry) || extraRows().some((r) => r.name.value === entry.key);
      if (!editing && duplicate && !newCollection) {
        say("Exame já registrado. Escolha como continuar.");
        const edit = button("Editar registro", () =>
          start(
            entry,
            raw,
            true,
            recorded(entry)
              ? null
              : extraRows().find((r) => r.name.value === entry.key),
          ),
        );
        editor.append(edit);
        editor.append(
          button("Nova coleta", () => start(entry, raw, false, null, true)),
        );
        if (queue.length) editor.append(button("Pular", advance));
        editor.append(button("Cancelar", cancel));
        edit.focus();
        return;
      }
      if (entry.field) {
        controls.original = entry.field.value;
        const existing = meta[entry.key] || {};
        const parsed = raw !== undefined ? split(entry, raw) : null;
        controls.value = input(
          "Resultado · " + entry.title,
          parsed?.value ??
            extra?.value.value ??
            (editing ? entry.field.value : ""),
        );
        controls.unit = input(
          "Unidade do laudo",
          parsed?.unit ??
            extra?.unit.value ??
            (editing ? existing.unit : undefined) ??
            entry.unit.value,
        );
        controls.date = input(
          newCollection ? "Data da nova coleta" : "Data da coleta (opcional)",
          extra?.date.value || (editing ? existing.date : "") || "",
          "date",
        );
        controls.note = input(
          "Observação (opcional)",
          extra?.note.value || (editing ? existing.note : "") || "",
        );
        controls.newCollection = newCollection;
      } else {
        controls.parts = fields(entry).map((original) => {
          const el = original.cloneNode(true);
          el.removeAttribute("name");
          el.removeAttribute("id");
          el.disabled = false;
          el.value = extra
            ? meta[extra.name.name]?.parts?.[original.name] || ""
            : newCollection
              ? ""
              : original.value;
          if (
            raw !== undefined &&
            original.name === (entry.key === "EAS" ? "urineNotes" : "epfNotes")
          )
            el.value = raw;
          const label = original.closest("label").firstChild.textContent.trim();
          labeled(label, el);
          return { original, el, before: original.value };
        });
        controls.newCollection = newCollection;
        const report = controls.parts.find(
          (p) =>
            p.original.name ===
            (entry.key === "EAS" ? "urineNotes" : "epfNotes"),
        );
        editor.prepend(report.el.closest("label"));
        controls.first = report.el;
      }
      editor.append(button("Confirmar", commit), button("Cancelar", cancel));
      if (queue.length) editor.append(button("Pular", advance));
      editor.append(
        button(
          favorites.has(entry.key) ? "Remover favorito" : "Favoritar",
          (e) => {
            if (favorites.has(entry.key)) favorites.delete(entry.key);
            else favorites.add(entry.key);
            e.target.textContent = favorites.has(entry.key)
              ? "Remover favorito"
              : "Favoritar";
            shortcuts();
          },
        ),
      );
      (controls.value || controls.first).focus();
    }
    function cancel() {
      queue = [];
      reset();
      focusSearch();
      say("Entrada cancelada.", "info");
    }
    function choose(index) {
      const entry = hits[index]?.entry,
        value = inline;
      if (!entry) return;
      start(entry, value);
      if (
        value !== undefined &&
        controls?.value &&
        !split(entry, value).structured
      )
        commit();
      else if (value !== undefined && controls?.parts && !recorded(entry))
        commit();
    }
    function fail(el, text) {
      say(text, "error");
      el.focus();
      return false;
    }
    function snapshot(entry) {
      return {
        values: fields(entry).map((el) => el.value),
        metadata: meta[entry.key] && { ...meta[entry.key] },
      };
    }
    function restore(entry, state) {
      fields(entry).forEach((el, i) => (el.value = state.values[i]));
      if (state.metadata) meta[entry.key] = state.metadata;
      else delete meta[entry.key];
      writeMeta();
    }
    function track(entry) {
      counts.set(entry.key, (counts.get(entry.key) || 0) + 1);
      const i = recent.indexOf(entry.key);
      if (i >= 0) recent.splice(i, 1);
      recent.unshift(entry.key);
    }
    function distinctDate(entry, date, extra) {
      const nativeDate = entry.field
        ? meta[entry.key]?.date
        : form.elements[entry.key === "EAS" ? "urineDate" : "epfDate"]?.value;
      const baseDate = nativeDate || form.elements.date.value;
      return (
        date &&
        !(recorded(entry) && (!baseDate || baseDate === date)) &&
        !extraRows().some(
          (r) =>
            r.row !== extra?.row &&
            r.name.value === entry.key &&
            (!r.date.value || r.date.value === date),
        )
      );
    }
    function saveExtra(values, details) {
      const row = editingExtra?.row || addLab(values);
      if (editingExtra)
        for (const [k, v] of Object.entries(values)) editingExtra[k].value = v;
      const id = row.querySelector("input").name;
      stamp(id, details);
      undo = editingExtra
        ? undefined
        : () => {
            row.remove();
            delete meta[id];
            writeMeta();
          };
    }
    function commit() {
      if (!controls?.value && !controls?.parts) return;
      const entry = selected,
        before = snapshot(entry);
      if (
        editingExtra &&
        (!editingExtra.row.isConnected ||
          [...editingExtra.row.querySelectorAll("input")].some(
            (el, i) => el.value !== controls.extraBefore[i],
          ))
      ) {
        return fail(
          controls.value || controls.first,
          "A coleta mudou no formulário. Confira o registro antes de editar novamente.",
        );
      }
      if (controls.value) {
        let value = controls.value.value.trim();
        const unit = controls.unit.value.trim(),
          date = controls.date.value,
          note = controls.note.value.trim();
        if (entry.field.value !== controls.original)
          return fail(
            controls.value,
            "O resultado mudou no formulário. Confira o registro antes de editar novamente.",
          );
        if (!value && queue.length) {
          advance();
          return;
        }
        if (!value)
          return fail(
            controls.value,
            "Informe o resultado ou pule este exame.",
          );
        const typed = split(entry, value);
        if (typed.structured && typed.value === value && unit)
          return fail(
            controls.unit,
            "Para transcrever texto livre, inclua a unidade no próprio resultado e deixe este campo vazio.",
          );
        if (typed.value !== value) {
          if (typed.unit !== unit)
            return fail(
              controls.unit,
              "A unidade digitada no resultado difere do campo de unidade. Confira o laudo.",
            );
          value = typed.value;
        }
        if (entry.unit.readOnly && !unit && !typed.structured)
          return fail(controls.unit, "Informe a unidade do laudo.");
        if (controls.newCollection || editingExtra) {
          if (!distinctDate(entry, date, editingExtra))
            return fail(
              controls.date,
              "Informe datas distintas para a coleta anterior e a nova coleta.",
            );
          saveExtra({ name: entry.key, value, unit, date, note }, {});
        } else {
          if (
            extraRows().some(
              (r) =>
                r.name.value === entry.key &&
                ((!date && !form.elements.date.value) ||
                  r.date.value === (date || form.elements.date.value)),
            )
          )
            return fail(
              controls.date,
              "Confira as datas das coletas deste exame.",
            );
          if (!entry.unit.readOnly && entry.unit.value !== unit) {
            entry.unit.value = unit;
            entry.unit.dispatchEvent(new Event("input", { bubbles: true }));
          }
          entry.field.value = value;
          stamp(entry.key, { unit, date, note });
          undo = () => restore(entry, before);
        }
      } else {
        if (controls.parts.some((p) => p.original.value !== p.before))
          return fail(
            controls.first,
            "O laudo mudou no formulário. Confira o registro antes de editar novamente.",
          );
        if (!controls.parts.some((p) => p.el.value.trim()))
          return fail(controls.parts[0].el, "Informe ao menos um resultado.");
        const data = Object.fromEntries(
          controls.parts.map((p) => [p.original.name, p.el.value]),
        );
        try {
          LabDetails.compose(data);
        } catch (error) {
          const target =
            controls.parts.find((p) => p.original.name === error.field) ||
            controls.parts[0];
          return fail(target.el, error.message);
        }
        const datePart = controls.parts.find((p) => p.original.type === "date");
        if (controls.newCollection || editingExtra) {
          const date = datePart.el.value;
          if (!distinctDate(entry, date, editingExtra))
            return fail(
              datePart.el,
              "Informe datas distintas para a coleta anterior e a nova coleta.",
            );
          const value = LabDetails.compose({
            ...data,
            [datePart.original.name]: "",
          })[0]
            .slice(entry.key.length)
            .replace(/^: /, "")
            .trim();
          saveExtra(
            { name: entry.key, value, unit: "", date, note: "" },
            { parts: data },
          );
        } else {
          const date = datePart.el.value || form.elements.date.value;
          if (
            extraRows().some(
              (r) =>
                r.name.value === entry.key && (!date || r.date.value === date),
            )
          )
            return fail(
              datePart.el,
              "Confira as datas das coletas deste exame.",
            );
          controls.parts.forEach((p) => (p.original.value = p.el.value));
          stamp(entry.key, {});
          undo = () => restore(entry, before);
        }
      }
      writeMeta();
      dirty();
      track(entry);
      renderRecords();
      shortcuts();
      advance();
      if (!selected) say(entry.title + " registrado.", "success");
    }
    function recordLine(id, text, edit, remove) {
      const row = document.createElement("div");
      row.className = "qe-record";
      row.dataset.order = meta[id]?.order || 0;
      const description = document.createElement("div");
      description.className = "qe-record-text";
      description.id = "qe-record-" + encodeURIComponent(id);
      description.textContent = text;
      const actions = document.createElement("div");
      actions.className = "qe-actions";
      for (const action of [button("Editar", edit), button("Remover", remove)]) {
        action.setAttribute("aria-describedby", description.id);
        actions.append(action);
      }
      row.append(description, actions);
      return row;
    }
    function renderRecords() {
      const records = get("#qe-records"),
        nodes = [];
      const keys = new Set([...Object.keys(meta), ...catalog.keys()]);
      for (const key of keys) {
        const entry = catalog.get(key);
        if (!entry || !recorded(entry)) continue;
        const description = entry.field
          ? [
              entry.title,
              entry.field.value,
              meta[key]?.unit,
              displayDate(meta[key]?.date || form.elements.date.value),
              meta[key]?.note,
            ]
              .filter(Boolean)
              .join(" · ")
          : LabDetails.compose(
              Object.fromEntries(
                fields(entry).map((el) => [el.name, el.value]),
              ),
              true,
            ).join(" ");
        nodes.push(
          recordLine(
            key,
            description,
            () => start(entry, undefined, true),
            () => {
              const before = snapshot(entry);
              fields(entry).forEach((el) => (el.value = ""));
              delete meta[key];
              writeMeta();
              undo = () => restore(entry, before);
              dirty();
              renderRecords();
              focusSearch();
            },
          ),
        );
      }
      for (const extra of extraRows()) {
        const entry = catalog.get(extra.name.value);
        if (!extra.value.value || !extra.name.value) continue;
        nodes.push(
          recordLine(
            extra.name.name,
            [
              entry?.title || extra.name.value,
              extra.value.value,
              extra.unit.value,
              displayDate(extra.date.value),
              extra.note.value,
            ]
              .filter(Boolean)
              .join(" · "),
            () => {
              if (entry && (entry.field || meta[extra.name.name]?.parts))
                start(entry, undefined, true, extra);
              else {
                extra.value
                  .closest("section")
                  ?.querySelector('.section-toggle[aria-expanded="false"]')
                  ?.click();
                traditionalPanel.open = true;
                extra.value.focus();
              }
            },
            () => {
              const next = extra.row.nextElementSibling;
              const id = extra.name.name,
                previous = meta[id];
              extra.row.remove();
              delete meta[id];
              writeMeta();
              undo = () => {
                form
                  .querySelector("#extras")
                  .insertBefore(extra.row, next?.isConnected ? next : null);
                if (previous) meta[id] = previous;
                writeMeta();
              };
              dirty();
              renderRecords();
              focusSearch();
            },
          ),
        );
      }
      nodes.sort((a, b) => Number(a.dataset.order) - Number(b.dataset.order));
      records.replaceChildren(...nodes);
      get("#qe-count").textContent =
        "Exames registrados (" + nodes.length + ")";
      undoButton.disabled = !undo;
      lockEntry(!!selected);
    }
    function shortcuts() {
      const panel = get("#qe-shortcuts");
      panel.replaceChildren();
      function group(label, keys) {
        if (!keys.length) return;
        const line = document.createElement("div");
        line.className = "qe-actions";
        line.append(label);
        keys.forEach((k) =>
          line.append(button(k, () => start(catalog.get(k)))),
        );
        panel.append(line);
      }
      group("Favoritos", [...favorites]);
      group("Recentes", recent.slice(0, 5));
      group(
        "Frequentes",
        [...counts.keys()]
          .sort((a, b) => counts.get(b) - counts.get(a))
          .slice(0, 5),
      );
      const label = document.createElement("label");
      label.append("Nome do conjunto de favoritos");
      const name = document.createElement("input");
      label.append(name);
      panel.append(
        label,
        button("Salvar conjunto", () => {
          if (!favorites.size || !name.value.trim())
            return say("Escolha favoritos e informe um nome para o conjunto.");
          if (sets.has(name.value.trim()))
            return say("Já existe um conjunto com esse nome.");
          sets.set(name.value.trim(), [...favorites]);
          shortcuts();
          say("Conjunto salvo nesta sessão.");
        }),
      );
      for (const [title, keys] of sets) {
        const actions = document.createElement("div");
        actions.className = "qe-actions";
        actions.append(
          button(title, () => {
            queue = keys.slice();
            advance();
          }),
          button("Excluir " + title, () => {
            sets.delete(title);
            shortcuts();
          }),
        );
        panel.append(actions);
      }
      lockEntry(!!selected);
    }
    const undoButton = button("Desfazer", () => {
      if (!undo) return;
      undo();
      undo = undefined;
      dirty();
      renderRecords();
      reset();
      focusSearch();
      say("Alteração desfeita.");
    });
    const traditionalPanel = document.createElement("details");
    traditionalPanel.className = "panel";
    const title = document.createElement("summary");
    title.textContent = "Preenchimento por categorias";
    const firstGroup = container.querySelector(".lab-group");
    const groupsAndReports = [...container.children].slice(
      [...container.children].indexOf(firstGroup),
    );
    firstGroup.before(traditionalPanel);
    traditionalPanel.append(title, ...groupsAndReports);
    const traditional = button("Ver categorias", () => {
      traditionalPanel.open = true;
      title.focus();
    });
    get("#qe-actions").append(
      undoButton,
      traditional,
      button("Revisar evolução", () => {
        Flow.view("text");
        document.querySelector("#output").focus();
      }),
    );
    search.addEventListener("input", suggest);
    for (const event of ["input", "change"])
      root.addEventListener(event, (e) => e.stopPropagation());
    root.addEventListener("keydown", (e) => {
      if (e.isComposing || e.keyCode === 229) {
        e.stopPropagation();
        return;
      }
      if (e.repeat) {
        if (e.key === "Enter") {
          e.stopPropagation();
          e.preventDefault();
        }
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        e.stopPropagation();
        Flow.view("text");
        document.querySelector("#output").focus();
        return;
      }
      if (e.altKey && e.key.toLowerCase() === "q") {
        e.preventDefault();
        if (!selected) focusSearch();
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        if (selected) cancel();
        else closeList();
        return;
      }
      if (e.target === search) {
        if (["ArrowUp", "ArrowDown"].includes(e.key)) {
          e.preventDefault();
          if (!hits.length) suggest();
          if (hits.length)
            highlight(
              active < 0
                ? e.key === "ArrowDown"
                  ? 0
                  : hits.length - 1
                : (active + (e.key === "ArrowDown" ? 1 : -1) + hits.length) %
                    hits.length,
            );
        } else if (e.key === "Enter") {
          e.preventDefault();
          e.stopPropagation();
          choose(active);
        }
      } else if (
        controls?.first === e.target &&
        e.key === "Enter" &&
        !e.shiftKey
      ) {
        e.preventDefault();
        e.stopPropagation();
        commit();
      } else if (
        editor.contains(e.target) &&
        e.key === "Enter" &&
        e.target.tagName === "INPUT"
      ) {
        e.preventDefault();
        e.stopPropagation();
        if (controls?.parts) {
          const i = controls.parts.findIndex((p) => p.el === e.target);
          if (i >= 0 && i + 1 < controls.parts.length) {
            controls.parts[i + 1].el.focus();
            return;
          }
        }
        commit();
      }
    });
    form.addEventListener("keydown", (e) => {
      if (
        e.altKey &&
        e.key.toLowerCase() === "q" &&
        !container.hidden &&
        !selected
      ) {
        e.preventDefault();
        focusSearch();
      }
    });
    form.addEventListener("input", (e) => {
      if (root.contains(e.target)) return;
      if (e.target !== metaField) {
        undo = undefined;
        if (e.target.closest("#extras")) {
          const id = e.target.closest(".lab-row")?.querySelector("input")?.name;
          if (meta[id]?.parts) {
            delete meta[id].parts;
            writeMeta();
          }
        }
        if (e.target.name?.startsWith("lab:")) {
          const key = e.target.name.slice(4);
          if (!e.target.value) delete meta[key];
          else if (
            meta[key] &&
            !/^(?:[<>]=?|[≤≥])?\s*[+-]?\d+(?:[.,]\d+)?$/.test(
              e.target.value.trim(),
            )
          )
            meta[key].unit = "";

          writeMeta();
        }
      }
      renderRecords();
    });
    new MutationObserver(() => {
      renderRecords();
    }).observe(form.querySelector("#extras"), { childList: true });
    form.addEventListener("change", (e) => {
      if (!root.contains(e.target)) renderRecords();
    });
    form.quickDraft = () => ({
      query: search.value,
      categoriesOpen: traditionalPanel.open,
      key: selected?.key,
      queue: queue.slice(),
      extra: editingExtra?.name.name,
      adding: controls?.newCollection,
      editing: !!controls?.value || !!controls?.parts,
      values: [...editor.querySelectorAll("input,textarea,select")].map(
        (el) => el.value,
      ),
    });
    shortcuts();
    renderRecords();
    const draft = typeof drafts !== "undefined" && drafts.lab?.quickDraft;
    if (draft) {
      traditionalPanel.open = !!draft.categoriesOpen;
      search.value = draft.query || "";
      queue = draft.queue || [];
      if (draft.key && catalog.has(draft.key)) {
        const extra = extraRows().find((r) => r.name.name === draft.extra);
        start(
          catalog.get(draft.key),
          undefined,
          draft.editing,
          extra,
          draft.adding,
        );
        [...editor.querySelectorAll("input,textarea,select")].forEach(
          (el, i) => {
            if (draft.values[i] !== undefined) el.value = draft.values[i];
          },
        );
      } else if (search.value) suggest();
    }
  }
  return { mount };
})();
