// Teachable Machine Model URL
const MODEL_URL = "https://teachablemachine.withgoogle.com/models/SlzsWqKvG/";

// Preset Job Data
const JOB_PRESETS = {
  "Class 1": {
    title: "의사 (Doctor)",
    description: "생과 사를 가르는 메스의 지배자. 차가운 이성과 뜨거운 심장을 가졌으며 회진 돌 때의 발걸음 소리만으로 주변의 긴장감을 좌우하는 압도적인 카리스마의 소유자. 차가운 청진기 뒤에 숨겨진 따뜻한 인간미가 매력 포인트이며 처방전의 악필마저 예술적인 암호로 승화시킵니다."
  },
  "Class 3": {
    title: "개발자 (Developer)",
    description: "밤샘의 지배자이자 커피를 코드로 변환하는 인간 머신. '이게 왜 안 되지?'와 '이게 왜 되지?' 사이에서 고뇌하며, 버그 하나를 잡기 위해 온 우주의 에너지를 손가락 끝에 모으는 진정한 터미네이터. 모니터의 파란 불빛을 연인 삼아 디지털 세상을 조용히 구축해 갑니다."
  },
  "planner": {
    title: "기획자 (PM / Planner)",
    description: "말 한마디로 천 냥 빚을 지우고 개발자와 디자이너의 일정을 뒤흔드는 마법사. '간단히 이것만 수정해주세요'라는 위험한 대사로 실무자들의 혈압을 조절하는 뛰어난 스토리텔러이자 화려한 와이어프레임 설계의 독보적 권위자입니다."
  },
  "designer": {
    title: "디자이너 (Designer)",
    description: "픽셀 하나 오차도 용납하지 않는 디테일의 악마. 일반인은 구분하기 불가능한 '#FFFFFF'와 '#F9F9F9'의 미묘한 차이를 밝혀내며, 마우스 클릭 한 번으로 무미건조한 화면에 생명력과 세련미를 불어넣는 진정한 감성 예술가."
  },
  "freeman": {
    title: "백수 (Free Soul)",
    description: "이불 속 최적 온도를 매일 연구하며 소파와 물아일체 경지에 도달한 방구석의 현자. 눕기 기술의 만렙을 찍었으며 매시간 생체 리듬의 효율을 극대화합니다. 지갑은 얇아도 영혼의 자유와 힐링만큼은 그 누구보다 호화롭게 만끽하는 진정한 가성비의 신성."
  }
};

// State Variables
let model = null;
let selectedFile = null;
let imageSrc = null;
let computedSpecs = null;
let isModelLoading = false;

// DOM Elements
const stateUpload = document.getElementById("state-upload");
const stateScanning = document.getElementById("state-scanning");
const stateResult = document.getElementById("state-result");

const dropZone = document.getElementById("drop-zone");
const fileInput = document.getElementById("file-input");
const uploadEmptyState = document.getElementById("upload-empty-state");
const uploadPreviewState = document.getElementById("upload-preview-state");
const imagePreview = document.getElementById("image-preview");
const btnAnalyze = document.getElementById("btn-analyze");

const scanningImage = document.getElementById("scanning-image");
const hudLuminance = document.getElementById("hud-luminance");
const hudNoise = document.getElementById("hud-noise");
const consoleLogs = document.getElementById("console-logs");

const resultTargetId = document.getElementById("result-target-id");
const resultImage = document.getElementById("result-image");
const specHash = document.getElementById("spec-hash");
const specBrightness = document.getElementById("spec-brightness");
const specContrast = document.getElementById("spec-contrast");
const specComplexity = document.getElementById("spec-complexity");
const resultJobTitle = document.getElementById("result-job-title");
const resultJobDescription = document.getElementById("result-job-description");
const progressBarsContainer = document.getElementById("progress-bars-container");

const btnRetry = document.getElementById("btn-retry");
const btnCopyLink = document.getElementById("btn-copy-link");
const toast = document.getElementById("toast");
const toastText = document.getElementById("toast-text");

// Initialize application event listeners
document.addEventListener("DOMContentLoaded", () => {
  setupUploadEvents();
  setupActionEvents();
  preloadModel();
});

// Setup Upload Interactions
function setupUploadEvents() {
  dropZone.addEventListener("click", () => fileInput.click());
  
  fileInput.addEventListener("change", (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelected(e.target.files[0]);
    }
  });

  dropZone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropZone.classList.add("drag-over");
  });

  ["dragleave", "dragend"].forEach(type => {
    dropZone.addEventListener(type, () => {
      dropZone.classList.remove("drag-over");
    });
  });

  dropZone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropZone.classList.remove("drag-over");
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelected(e.dataTransfer.files[0]);
    }
  });
}

// Action button triggers
function setupActionEvents() {
  btnAnalyze.addEventListener("click", startScanningPhase);
  btnRetry.addEventListener("click", resetToUploadPhase);
  btnCopyLink.addEventListener("click", copyResultToClipboard);
}

// Preload the teachable machine model in background
async function preloadModel() {
  if (model || isModelLoading) return;
  isModelLoading = true;
  try {
    const modelURL = MODEL_URL + "model.json";
    const metadataURL = MODEL_URL + "metadata.json";
    model = await tmImage.load(modelURL, metadataURL);
    console.log("Teachable Machine Model Loaded Successfully.");
  } catch (err) {
    console.error("Failed to preload TM model", err);
  } finally {
    isModelLoading = false;
  }
}

// Handle file loading and verification
function handleFileSelected(file) {
  if (!file.type.startsWith("image/")) {
    showToast("이미지 파일만 업로드 가능합니다.");
    return;
  }
  selectedFile = file;

  const reader = new FileReader();
  reader.onload = (e) => {
    imageSrc = e.target.result;
    imagePreview.src = imageSrc;
    
    uploadEmptyState.classList.add("hidden");
    uploadPreviewState.classList.remove("hidden");
    
    btnAnalyze.classList.remove("disabled");
    btnAnalyze.removeAttribute("disabled");
  };
  reader.readAsDataURL(file);
}

// Transition to scanning screen and run 3-second protocol
async function startScanningPhase() {
  if (!selectedFile || !imageSrc) return;
  
  // Update state UI
  stateUpload.classList.add("hidden");
  stateUpload.classList.remove("active");
  stateScanning.classList.remove("hidden");
  stateScanning.classList.add("active");
  
  scanningImage.src = imageSrc;

  // Compute image specs immediately using canvas for realism
  computedSpecs = await analyzeImageStats(imageSrc, selectedFile.name, selectedFile.size);
  
  // Set initial HUD spec displays
  hudLuminance.innerText = computedSpecs.brightness;
  hudNoise.innerText = computedSpecs.complexity;

  // Run the sequential loading texts console display
  const scanLogs = [
    "[시스템] 이미지 해독 엔진 가동 및 리소스 배정...",
    `[분석] 해시 추출 성공: ${computedSpecs.hash}`,
    `[분석] 색채 톤 판독 완료: ${computedSpecs.brightness}% Luminance`,
    `[분석] 안면 대비 측정 성공: ${computedSpecs.contrast}% Contrast Ratio`,
    "[연산] 구글 티처블 머신 AI 가중치 동기화 중...",
    "[연산] 딥러닝 인공지능 안면 분류기 분류 실행...",
    "[대조] 신경망 특징 벡터 매핑 대조 중...",
    "[완료] 관상 매핑 알고리즘 완료! 종합 데이터 수합 중..."
  ];

  consoleLogs.innerHTML = "";
  let logIndex = 0;
  
  const logInterval = setInterval(() => {
    if (logIndex < scanLogs.length) {
      addConsoleLine(scanLogs[logIndex], logIndex === scanLogs.length - 1);
      logIndex++;
    }
  }, 350); // Show logs sequentially over ~2.8s

  // Ensure model is loaded, run prediction
  let predictions = null;
  try {
    if (!model) {
      const modelURL = MODEL_URL + "model.json";
      const metadataURL = MODEL_URL + "metadata.json";
      model = await tmImage.load(modelURL, metadataURL);
    }
    
    // Perform model prediction
    // Create temporary image element for TM library
    const tempImg = new Image();
    tempImg.src = imageSrc;
    await new Promise(resolve => tempImg.onload = resolve);
    predictions = await model.predict(tempImg);
  } catch (err) {
    console.error("AI Prediction Error: ", err);
  }

  // Final transition after console logs and prediction finish
  setTimeout(() => {
    clearInterval(logInterval);
    showResultPhase(predictions);
  }, 3000); // Wait exactly 3 seconds for scan effect
}

// Add terminal lines with specific coloring
function addConsoleLine(text, isLast) {
  const line = document.createElement("div");
  line.className = "console-line";
  if (isLast) line.classList.add("current");
  line.innerText = "> " + text;
  consoleLogs.appendChild(line);
  consoleLogs.scrollTop = consoleLogs.scrollHeight;
}

// Canvas-based image analytics
function analyzeImageStats(src, filename, size) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      const sampleSize = 16;
      canvas.width = sampleSize;
      canvas.height = sampleSize;
      
      if (!ctx) {
        resolve(fallbackSpecs(filename, size));
        return;
      }
      
      ctx.drawImage(img, 0, 0, sampleSize, sampleSize);
      const imgData = ctx.getImageData(0, 0, sampleSize, sampleSize);
      const data = imgData.data;
      
      let totalLum = 0;
      let totalR = 0, totalG = 0, totalB = 0;
      let luminanceList = [];

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        totalR += r;
        totalG += g;
        totalB += b;
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        totalLum += lum;
        luminanceList.push(lum);
      }

      const pixels = sampleSize * sampleSize;
      const avgBrightness = Math.round((totalLum / pixels) / 255 * 100);
      
      // Contrast standard deviation
      const avgLum = totalLum / pixels;
      const variance = luminanceList.reduce((acc, curr) => acc + Math.pow(curr - avgLum, 2), 0) / pixels;
      const avgContrast = Math.round(Math.min((Math.sqrt(variance) / 128) * 100, 100));

      // Color complexity (horizontal differences)
      let noiseSum = 0;
      for (let y = 0; y < sampleSize; y++) {
        for (let x = 0; x < sampleSize - 1; x++) {
          const idx1 = (y * sampleSize + x) * 4;
          const idx2 = (y * sampleSize + (x + 1)) * 4;
          noiseSum += Math.abs(data[idx1] - data[idx2]) +
                     Math.abs(data[idx1 + 1] - data[idx2 + 1]) +
                     Math.abs(data[idx1 + 2] - data[idx2 + 2]);
        }
      }
      const avgComplexity = Math.round(Math.min(((noiseSum / (sampleSize * (sampleSize - 1) * 3)) / 255) * 100 * 1.5, 100));

      // Hash calculations
      let hashNum = 0;
      for (let i = 0; i < filename.length; i++) {
        hashNum = (hashNum << 5) - hashNum + filename.charCodeAt(i);
        hashNum |= 0;
      }
      hashNum = Math.abs(hashNum + size + avgBrightness * 32);
      const toHex = (c) => Math.round(c).toString(16).padStart(2, '0');
      const hashHex = `#${toHex(totalR/pixels)}${toHex(totalG/pixels)}${toHex(totalB/pixels)}`.toUpperCase();

      resolve({
        brightness: Math.max(10, Math.min(avgBrightness, 100)),
        contrast: Math.max(10, Math.min(avgContrast, 100)),
        complexity: Math.max(10, Math.min(avgComplexity, 100)),
        hash: hashHex,
        hashNum: hashNum
      });
    };
    img.src = src;
  });
}

function fallbackSpecs(filename, size) {
  let hashNum = 0;
  for (let i = 0; i < filename.length; i++) {
    hashNum = (hashNum << 5) - hashNum + filename.charCodeAt(i);
    hashNum |= 0;
  }
  return {
    brightness: 55,
    contrast: 62,
    complexity: 48,
    hash: "#00F0FF",
    hashNum: Math.abs(hashNum + size)
  };
}

// Display results screen
function showResultPhase(predictions) {
  stateScanning.classList.add("hidden");
  stateScanning.classList.remove("active");
  stateResult.classList.remove("hidden");
  stateResult.classList.add("active");

  // Load result target ID and details
  resultTargetId.innerText = `TARGET ID: F-${(computedSpecs.hashNum % 90000 + 10000)}`;
  resultImage.src = imageSrc;
  
  specHash.innerText = computedSpecs.hash;
  specHash.style.color = computedSpecs.hash;
  specBrightness.innerText = computedSpecs.brightness + "%";
  specContrast.innerText = computedSpecs.contrast + "%";
  specComplexity.innerText = computedSpecs.complexity + "%";

  // Default probabilities if AI prediction fails
  let probMap = {
    "Class 1": 0.5,
    "Class 3": 0.5
  };

  if (predictions && predictions.length > 0) {
    predictions.forEach(p => {
      probMap[p.className] = p.probability;
    });
  }

  // Map to percentages (0-100)
  const p1 = Math.round(probMap["Class 1"] * 100);
  const p3 = Math.round(probMap["Class 3"] * 100);

  // Generate auxiliary classes to fill out top 3
  // Planner gets higher values if Class 3 (Developer) is higher
  const plannerVal = Math.round(p3 * 0.4 + p1 * 0.15 + (computedSpecs.hashNum % 10));
  // Designer gets higher values if Class 1 (Doctor) is higher
  const designerVal = Math.round(p1 * 0.45 + p3 * 0.1 + ((computedSpecs.hashNum + 3) % 10));
  // Free soul gets a small random slice
  const freemanVal = Math.round((100 - Math.max(p1, p3)) * 0.3 + (computedSpecs.hashNum % 8));

  // Assemble list of jobs
  const jobList = [
    { id: "Class 1", score: p1 },
    { id: "Class 3", score: p3 },
    { id: "planner", score: plannerVal },
    { id: "designer", score: designerVal },
    { id: "freeman", score: freemanVal }
  ];

  // Sort by score descending
  jobList.sort((a, b) => b.score - a.score);

  // Ensure top scores are visually distinct and sum/order makes sense
  // Map primary job match
  const topJob = jobList[0];
  const matchedJobPreset = JOB_PRESETS[topJob.id];

  resultJobTitle.innerText = matchedJobPreset.title;
  resultJobDescription.innerText = matchedJobPreset.description;

  // Clear and render the top 3 progress bars
  progressBarsContainer.innerHTML = "";
  
  for (let i = 0; i < 3; i++) {
    const job = jobList[i];
    const preset = JOB_PRESETS[job.id];
    
    const wrapper = document.createElement("div");
    wrapper.className = "progress-bar-wrapper";
    
    // Limit displaying value to max 100
    const scoreVal = Math.min(job.score, 100);

    wrapper.innerHTML = `
      <div class="progress-bar-label-row">
        <span class="progress-job-name">${preset.title}</span>
        <span class="progress-percent-value">${scoreVal}% 싱크로율</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill progress-fill-${i + 1}" style="width: 0%"></div>
      </div>
    `;
    progressBarsContainer.appendChild(wrapper);

    // Trigger width animations dynamically on layout render
    setTimeout(() => {
      const fillEl = wrapper.querySelector(".progress-fill");
      if (fillEl) fillEl.style.width = scoreVal + "%";
    }, 100 + (i * 150));
  }
}

// Reset app state
function resetToUploadPhase() {
  selectedFile = null;
  imageSrc = null;
  computedSpecs = null;
  
  fileInput.value = "";
  imagePreview.src = "";
  
  uploadPreviewState.classList.add("hidden");
  uploadEmptyState.classList.remove("hidden");
  
  btnAnalyze.classList.add("disabled");
  btnAnalyze.setAttribute("disabled", "true");

  stateResult.classList.add("hidden");
  stateResult.classList.remove("active");
  stateUpload.classList.remove("hidden");
  stateUpload.classList.add("active");
}

// Share function via Clipboard copy
function copyResultToClipboard() {
  const jobTitle = resultJobTitle.innerText;
  const shareText = `[AI 직업 관상 테스트]\n내 얼굴이 말해주는 내 천직은 바로... "${jobTitle}"!\n첨단 AI 분류 모델로 당신의 직업 관상과 매칭률을 테스트해보세요.\n`;
  const shareUrl = window.location.origin + window.location.pathname;

  if (navigator.clipboard) {
    navigator.clipboard.writeText(shareText + shareUrl)
      .then(() => showToast("결과 링크가 클립보드에 복사되었습니다!"))
      .catch(() => fallbackClipboardCopy(shareText, shareUrl));
  } else {
    fallbackClipboardCopy(shareText, shareUrl);
  }
}

function fallbackClipboardCopy(text, url) {
  const textarea = document.createElement("textarea");
  textarea.value = text + url;
  textarea.style.position = "fixed";  // Avoid scrolling to bottom
  document.body.appendChild(textarea);
  textarea.select();
  try {
    document.execCommand("copy");
    showToast("결과 링크가 클립보드에 복사되었습니다!");
  } catch (err) {
    showToast("링크 복사에 실패했습니다. 주소창을 복사해주세요.");
  } finally {
    document.body.removeChild(textarea);
  }
}

// Toast Display helper
function showToast(message) {
  toastText.innerText = message;
  toast.classList.remove("hidden");
  
  setTimeout(() => {
    toast.classList.add("hidden");
  }, 2500);
}
