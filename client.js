/**
 * @local/dsh-add-image-button — persistent browser half.
 *
 * Adds an「添加图片」file-picker trigger at the left end of the composer tool
 * row (conversation.input.left, additive seat). The official image entry
 * points are drag-and-drop and paste only; this button covers the missing
 * selecting flow. Picked files ride the exact official draft-attachment
 * pipeline: conversation.createDraftImages (MIME validation + draft
 * descriptors + object URLs) then inputActions.addImages(ids); on busy or
 * rejection the draft registration is rolled back with
 * conversation.releaseDraftImages. The button disables while the input is
 * busy (adjudicating/submitting) or the session is removed.
 */
window.__ModuleLoader__.load({
  id: "@local/dsh-add-image-button",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    var react = require("react");

    var css =
      ".aib-trigger{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:none;border-radius:8px;color:var(--dsw-alias-label-secondary);background:transparent;cursor:pointer;transition:background-color .15s ease,color .15s ease}" +
      ".aib-trigger:hover:not(:disabled){color:var(--dsw-alias-label-primary);background:var(--dsw-alias-interactive-bg-hover)}" +
      ".aib-trigger:focus-visible{outline:2px solid var(--dsw-alias-outline-focus);outline-offset:1px}" +
      ".aib-trigger:disabled{opacity:.45;cursor:default}" +
      "@media (prefers-reduced-motion: reduce){.aib-trigger{transition:none}}";
    var tagId = "@local/dsh-add-image-button/style.css";
    if (typeof document !== "undefined" && document.querySelector('style[data-plugin-css="' + tagId + '"]') === null) {
      var tag = document.createElement("style");
      tag.dataset.pluginCss = tagId;
      tag.textContent = css;
      document.head.appendChild(tag);
    }

    var inject = ["slots"];

    function apply(ctx) {
      var slots = ctx.get("slots");
      if (slots === undefined) return;
      // Optional dependency: the conversation service owns browser-side draft
      // images; the button stays harmless (logged) when it is unavailable.
      var conversation = ctx.get("conversation");

      // One reused hidden file input for the whole plugin lifetime; the value
      // is reset after each change so re-picking the same file works.
      var picker = document.createElement("input");
      picker.type = "file";
      picker.accept = "image/*";
      picker.multiple = true;
      picker.style.display = "none";
      document.body.appendChild(picker);
      ctx.effect(function () {
        picker.remove();
      }, "add-image-button: file picker");

      function pick(inputActions) {
        if (conversation === undefined) {
          console.error("add-image-button: conversation service unavailable; cannot admit images");
          return;
        }
        if (inputActions === undefined) return;
        picker.onchange = function () {
          var files = Array.prototype.slice.call(picker.files || []);
          picker.value = "";
          if (files.length === 0) return;
          var images;
          try {
            images = conversation.createDraftImages(files);
          } catch (error) {
            console.error("add-image-button: rejected", error);
            return;
          }
          var ids = images.map(function (image) {
            return image.id;
          });
          if (inputActions.addImages(ids) === false) conversation.releaseDraftImages(images);
        };
        picker.click();
      }

      function AddImageButton(props) {
        var inputActions = props.inputActions;
        var session = props.session;
        var input = props.input;
        var busy = input === undefined || input.phase === "adjudicating" || input.phase === "submitting";
        var disabled = busy || session === undefined || session.removed === true;
        return react.createElement("button", {
          type: "button",
          className: "aib-trigger",
          title: "添加图片",
          "aria-label": "添加图片",
          disabled: disabled,
          onClick: function () {
            pick(inputActions);
          }
        }, react.createElement("svg", {
          width: 16,
          height: 16,
          viewBox: "0 0 24 24",
          fill: "none",
          stroke: "currentColor",
          strokeWidth: 2,
          strokeLinecap: "round",
          strokeLinejoin: "round",
          "aria-hidden": true
        },
          react.createElement("rect", { x: "3", y: "3", width: "18", height: "18", rx: "2" }),
          react.createElement("circle", { cx: "8.5", cy: "8.5", r: "1.5" }),
          react.createElement("path", { d: "M21 15l-5-5L5 21" })
        ));
      }

      slots.inject("conversation.input.left", function () {
        return slots.register(
          { name: "conversation.input.left", id: "add-image", order: 10, label: "添加图片" },
          AddImageButton
        );
      });
    }

    exports.apply = apply;
    exports.inject = inject;
    return module.exports;
  }
});
