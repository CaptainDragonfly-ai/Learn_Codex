const today = document.querySelector("#today");
const weekday = document.querySelector("#weekday");
const minutesInput = document.querySelector("#minutesInput");
const timeTip = document.querySelector("#timeTip");
const taskList = document.querySelector("#taskList");
const tasks = Array.from(taskList.querySelectorAll("li"));
const checkboxes = Array.from(taskList.querySelectorAll("input[type='checkbox']"));
const progressText = document.querySelector("#progressText");
const progressBar = document.querySelector("#progressBar");
const encouragement = document.querySelector("#encouragement");
const resetButton = document.querySelector("#resetButton");

const encouragements = [
  "先完成第一项：读懂今天的目标。",
  "已经开始了，继续完成下一个小任务。",
  "进度过半，说明你已经能看懂网页的基本组成。",
  "只差一点点，把最后一项也打勾。",
  "今天的学习打卡完成。你已经跑通了一次真实的 Codex 网页案例。"
];

function showToday() {
  const now = new Date();
  today.textContent = now.toLocaleDateString("zh-CN", {
    month: "long",
    day: "numeric"
  });
  weekday.textContent = now.toLocaleDateString("zh-CN", {
    weekday: "long"
  });
}

function getLocalTimeTip(minutes) {
  if (minutes < 20) {
    return "短练习也有效：先完成一个小目标。";
  }

  if (minutes <= 60) {
    return `适合新手的一节课：${minutes} 分钟。`;
  }

  return "时间比较长，建议中途休息 5 分钟。";
}

async function updateTimeTip() {
  const minutes = Number(minutesInput.value || 0);

  try {
    const response = await fetch(`/api/tip?minutes=${minutes}`);

    if (!response.ok) {
      throw new Error("Python API request failed");
    }

    const data = await response.json();
    timeTip.textContent = data.tip;
  } catch {
    timeTip.textContent = getLocalTimeTip(minutes);
  }
}

function updateProgress() {
  const doneCount = checkboxes.filter((checkbox) => checkbox.checked).length;
  const percent = Math.round((doneCount / checkboxes.length) * 100);
  const messageIndex = Math.min(doneCount, encouragements.length - 1);

  tasks.forEach((task, index) => {
    task.classList.toggle("done", checkboxes[index].checked);
  });

  progressText.textContent = `${percent}%`;
  progressBar.style.width = `${percent}%`;
  encouragement.textContent = encouragements[messageIndex];
}

function resetTasks() {
  checkboxes.forEach((checkbox) => {
    checkbox.checked = false;
  });
  updateProgress();
}

showToday();
updateTimeTip();
updateProgress();

minutesInput.addEventListener("input", updateTimeTip);
checkboxes.forEach((checkbox) => {
  checkbox.addEventListener("change", updateProgress);
});
resetButton.addEventListener("click", resetTasks);
