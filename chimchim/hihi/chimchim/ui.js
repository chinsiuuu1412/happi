import { copy, costumes, createPreview } from "./preview-adapter.js";
import { cardCanvas, letter, paintLetter } from "./birthday-card.js";

import { curtainShape } from "./vfx.js";

const $ = id => document.getElementById(id);
const view = $("view"), curtain = $("curtain"), dialog = $("confirm");
const canvas = $("scene");
const continueStages = new Set(["opening1", "opening2", "journey", "surprise"]);
let viewStage, fields = {}, confirmAction, videoOutput, activeMedia = null;
let lastTransition = false;
const downloadURLs = new Set();

function element(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value) node.textContent = value;
  return node;
}
function button(value, action, className = "") {
  const node = element("button", className, value);
  node.type = "button";
  node.addEventListener("click", action);
  return node;
}
function act(type, value) { preview.act(type, value); }
function next(label = "Tiếp tục", className = "") {
  return button(label, () => act("continue"), className);
}
function group(container, ...children) { container.append(...children); return container; }
function panel(title, body, ...actions) {
  const node = element("section", "panel");
  node.append(element("h2", "", title));
  if (body) node.append(element("p", "", body));
  if (actions.length) node.append(group(element("div", "actions"), ...actions));
  return node;
}
function confirm(message, action) {
  if (dialog.open) return;
  confirmAction = action;
  $("confirm-copy").textContent = message;
  dialog.returnValue = "cancel";
  dialog.showModal();
}
dialog.addEventListener("close", () => {
  const action = confirmAction;
  confirmAction = null;
  if (dialog.returnValue === "ok") action?.();
});
function replay() {
  const { media } = preview.snapshot();
  const reset = () => act("replay");
  if (media.live || (media.output && !media.downloadAsked)) {
    confirm("Bắt đầu lại sẽ xóa bản ghi hiện tại. Bạn có muốn tiếp tục?", reset);
  } else reset();
}
function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  downloadURLs.add(url);
  const link = element("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => { URL.revokeObjectURL(url); downloadURLs.delete(url); }, 2000);
}
function downloadCard() {
  cardCanvas().toBlob(blob => {
    if (blob) download(blob, "chimchim-thiep-sinh-nhat.png");
    else if (fields.status) fields.status.textContent = "Chưa tạo được PNG. Hãy thử lại.";
  }, "image/png");
}
function hp(role, count) {
  const node = element("div", "hp " + role);
  node.setAttribute("role", "img");
  for (let i = 0; i < count; i++) node.append(element("span"));
  return node;
}
function setHp(node, name, value) {
  node.setAttribute("aria-label", name + " " + value + "/" + node.children.length + " HP");
  Array.from(node.children).forEach((segment, i) => segment.toggleAttribute("data-full", i < value));
}
function build(stage, data) {
  const oldVideo = videoOutput;
  oldVideo?.show(null);
  videoOutput = activeMedia = null;
  fields = {};
  view.replaceChildren();
  if (stage === "paused") {
    view.append(element("div", "scrim"), panel("Đang tạm dừng", "Chọn Tiếp tục để trở lại.",
      button("Tiếp tục", () => act("resume"))));
  } else if (stage === "loading") {
    fields.status = element("p");
    fields.status.setAttribute("role", "status");
    fields.retry = button("Thử lại", () => act("load"));
    view.append(group(panel("Đang tải"), fields.status, fields.retry));
  } else if (continueStages.has(stage)) {
    fields.line = element("span");
    fields.caret = element("span", "caret", "▸");
    fields.caret.setAttribute("aria-hidden", "true");
    const heading = group(element("h1"), fields.line, fields.caret);
    view.append(group(element("section", "copy"), heading, next()));
  } else if (stage === "selection") {
    fields.costumes = costumes.map(([id, label]) => button(label, () => act("select", id)));
    view.append(element("h1", "title", "Chọn trang phục"),
      group(element("div", "costumes"), ...fields.costumes), next("Hoàn thành", "finish"));
  } else if (stage === "consent") {
    view.append(panel("Bạn có muốn ghi hình trò chơi?",
      "Video chỉ ghi hình và âm thanh do game tạo, được xử lý trên thiết bị của bạn. Camera, micro và màn hình thiết bị nằm ngoài phạm vi ghi. Bạn vẫn có thể chơi và tải thiệp PNG nếu bỏ qua.",
      button("Đồng ý ghi video và tiếp tục", () => act("consent", true)),
      button("Tiếp tục không ghi video", () => act("consent", false))));
  } else if (stage === "recording-start") {
    const status = panel("Đang chuẩn bị ghi video");
    status.setAttribute("role", "status");
    view.append(status);
  } else if (stage === "tutorial") {
    view.append(panel("Hướng dẫn trận đầu", copy.tutorial, next()));
  } else if (stage === "start" || stage === "ko") {
    view.append(group(element("section", "copy"), element("h1", stage === "ko" ? "ko-mark" : "", stage === "start" ? "START!" : "K.O.")));
  } else if (stage === "battle") {
    fields.player = hp("player", 5);
    fields.monster = hp("monster", 3);
    fields.timer = element("p", "timer");
    fields.timer.setAttribute("role", "timer");
    fields.line = element("p", "bubble monster");
    fields.answer = element("p", "bubble player");
    fields.choices = [0, 1].map(index => button("", () => act("answer", index)));
    fields.answers = group(element("div", "answers"), ...fields.choices);
    view.append(fields.player, fields.monster, fields.timer, fields.line, fields.answer, fields.answers);
  } else if (stage === "defeat") {
    view.append(element("div", "scrim"), panel("K.O.", copy.defeat,
      button("Chơi lại", () => act("retry")), button("Thoát", () => act("exit"))));
  } else if (stage === "victory" || stage === "victory-wait") {
    view.append(group(panel("Chiến thắng", copy.victory), element("p", "", copy.victoryNote)));
  } else if (stage === "envelope" || stage === "unseal") {
    const envelope = next(stage === "unseal" ? "Đang mở phong bì" : "Mở phong bì", "envelope");
    envelope.disabled = stage === "unseal";
    envelope.classList.toggle("opening", stage === "unseal");
    const layers = element("span", "envelope-art");
    layers.setAttribute("aria-hidden", "true");
    layers.append(...["back", "letter", "front", "flap", "seal"].map(layer => element("span", "envelope-" + layer)));
    envelope.prepend(layers);
    view.append(group(element("section", "copy envelope-scene"), envelope));
  } else if (stage === "card") {
    fields.reveal = data.letterReveal;
    fields.letter = cardCanvas({ preview: true, reveal: fields.reveal });
    fields.letter.className = "card-preview";
    fields.letter.setAttribute("aria-hidden", "true");
    const transcript = element("div", "sr-only");
    transcript.append(element("h1", "", letter.title),
      ...letter.paragraphs.map(p => element("p", "", p)), element("p", "", letter.signature));
    fields.cardActions = [next("Xem và tải"), button("Xem lại", replay)];
    view.append(group(element("section", "card"), transcript, fields.letter,
      group(element("div", "actions"), ...fields.cardActions)));
  } else if (stage === "export") {
    const video = element("video");
    video.controls = true;
    video.playsInline = true;
    video.hidden = true;
    video.addEventListener("error", () => {
      if (!activeMedia || !videoOutput?.matches(video.currentSrc)) return;
      fields.status.textContent = "Không phát được video trên trình duyệt này. PNG vẫn dùng được.";
      fields.download.disabled = true;
    });
    videoOutput = Spike05BResources.createLocalOutput(video);
    const png = cardCanvas({ preview: true });
    png.className = "card-preview";
    png.setAttribute("aria-label", "Xem trước PNG");
    fields.status = element("p");
    fields.status.setAttribute("role", "status");
    fields.download = button("Tải video", () => {
      if (!activeMedia) return;
      download(activeMedia.blob, "chimchim." + activeMedia.details.container);
      act("downloaded");
    });
    fields.delete = button("Xóa bản ghi", () => confirm("Xóa bản ghi này?", () => act("delete")));
    view.append(group(element("section", "export"), element("h1", "", "Video và PNG"), fields.status,
      video, group(element("div", "actions"), fields.download, fields.delete), png,
      group(element("div", "actions"), button("Tải PNG", downloadCard), next("Về thiệp"), button("Xem lại", replay))));
  }
  if (!["battle", "loading", "consent", "card"].includes(stage) && data.transition === null) {
    view.querySelector("button:not(:disabled)")?.focus({ preventScroll: true });
  }
}

function put(node, value) { if (node.textContent !== value) node.textContent = value; }
function render(data) {
  const stage = data.paused ? "paused" : data.stage;
  if (stage !== viewStage) {
    viewStage = stage;
    build(stage, data);
  }
  view.dataset.stage = stage;
  view.inert = data.transition !== null && !data.paused;
  curtain.hidden = !view.inert;
  if (!curtain.hidden) {
    const p = data.transition;
    curtain.style.clipPath = curtainShape(p, data.circle);
  } else if (lastTransition && !dialog.open && stage !== "battle") {
    view.querySelector("button:not(:disabled)")?.focus({ preventScroll: true });
  }
  lastTransition = view.inert;
  if (stage === "unseal") view.style.setProperty("--envelope-progress", String(data.envelopeProgress));
  if (stage === "card" && fields.reveal !== data.letterReveal) {
    fields.reveal = data.letterReveal;
    paintLetter(fields.letter, fields.reveal);
  }
  if (stage === "card") {
    for (const control of fields.cardActions) control.disabled = !data.cardReady;
  }
  $("mute").setAttribute("aria-pressed", String(data.muted));
  $("mute").setAttribute("aria-label", data.muted ? "Bật âm thanh" : "Tắt âm thanh");
  $("pause").hidden = !["battle", "tutorial"].includes(stage) || view.inert;
  $("stop").hidden = !["STARTING", "RECORDING", "PAUSED"].includes(data.media.phase);
  $("rec").hidden = data.media.phase !== "RECORDING";
  if (stage === "loading") {
    put(fields.status, data.loadError ? "Không tải được tài nguyên. " + data.loadError : "Đang chuẩn bị trò chơi…");
    fields.retry.hidden = !data.loadError;
  } else if (continueStages.has(stage)) {
    put(fields.line, data.line);
    fields.caret.hidden = data.revealing;
  } else if (stage === "selection") {
    fields.costumes.forEach((control, index) => control.setAttribute("aria-pressed", String(costumes[index][0] === data.costume)));
  } else if (stage === "battle") {
    setHp(fields.player, "Chi Mai", data.player);
    setHp(fields.monster, "Quái vật", data.monster);
    put(fields.line, data.line);
    fields.line.hidden = !data.line;
    put(fields.answer, data.answer);
    fields.answer.hidden = !data.answer;
    fields.timer.hidden = fields.answers.hidden = data.seconds === null;
    fields.timer.classList.toggle("urgent", data.seconds !== null && data.seconds <= 3);
    put(fields.timer, data.seconds === null ? "" : String(data.seconds));
    fields.choices.forEach((control, index) => {
      control.disabled = data.seconds === null;
      put(control, data.answers[index] ?? "");
    });
  } else if (stage === "export") {
    const media = data.media.output;
    if (media !== activeMedia) {
      activeMedia = media;
      videoOutput.show(media?.blob ?? null);
      fields.download.disabled = false;
    }
    fields.download.hidden = fields.delete.hidden = !media;
    const status = media ? (media.partial ? "Bản ghi một phần" : "Bản ghi đã sẵn sàng") :
      data.media.permission === "refused" ? "Bạn đã chọn không ghi hình. PNG vẫn dùng được." :
        ["UNAVAILABLE", "ERROR"].includes(data.media.phase) ? "Không thể hoàn tất video. PNG vẫn dùng được." :
          "Chưa có video để xem. PNG vẫn dùng được.";
    if (!fields.download.disabled) put(fields.status, status);
  }
}

const preview = createPreview(canvas, render);
$("mute").addEventListener("click", () => act("mute"));
$("pause").addEventListener("click", () => act("pause"));
$("stop").addEventListener("click", () =>
  confirm("Bạn muốn dừng ghi hay dừng và xóa bản ghi hiện tại?", () => act("stop")));
const deleteCurrent = button("Dừng và xóa", () => {
  dialog.close("cancel");
  act("delete");
});
dialog.querySelector(".actions").append(deleteCurrent);
$("stop").addEventListener("click", () => { deleteCurrent.hidden = false; });
dialog.addEventListener("close", () => { deleteCurrent.hidden = true; });
deleteCurrent.hidden = true;

view.addEventListener("click", event => {
  if (!event.target.closest("button") && continueStages.has(viewStage) && !view.inert) act("continue");
});
document.addEventListener("keydown", event => {
  if (event.repeat && ["Enter", " ", "1", "2"].includes(event.key)) {
    event.preventDefault();
    return;
  }
  if (event.defaultPrevented || dialog.open || view.inert) return;
  if (viewStage === "battle" && ["1", "2"].includes(event.key)) {
    event.preventDefault();
    act("answer", Number(event.key) - 1);
  } else if (continueStages.has(viewStage) && ["Enter", " "].includes(event.key) &&
      !event.target.closest("button, a, input, textarea, select")) {
    event.preventDefault();
    act("continue");
  }
});
addEventListener("pagehide", () => {
  videoOutput?.show(null);
  for (const url of downloadURLs) URL.revokeObjectURL(url);
  downloadURLs.clear();
});
void preview.start();

