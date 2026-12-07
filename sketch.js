// 행성 — 태양은 당긴다. 행성은 앞으로 나아가려 한다. 그 둘이 맞서는 동안 행성은 돈다.
// 점(태양)과 행성 둘, 그리고 그 사이의 선들.
// 선의 진하기 = 지금 태양이 당기는 힘. 행성 앞의 짧은 선 = 행성이 나아가려는 힘(속도).
// 가까워지면 세게 당기고 빨라지고, 멀어지면 약하게 당기고 느려진다.
//
// 행성 둘
//  · 내 행성(큰 원)       : 내가 밀당에 끼어들 수 있다
//  · 다른 행성(작은 원)   : 내가 통제할 수 없다. 내가 무엇을 하든 자기 궤도를 돈다
//
// 인터랙션
//  · 마우스 누르고 있기 : 태양이 내 행성을 더 세게 당긴다 → 끌려 들어가며 빨라진다
//                         떼면 원래 힘으로 돌아오고, 붙은 속도로 멀리 튕겨 나갔다 다시 돌아온다

let sun, GM, R0, pullMul = 1;
let mine, other;

class Planet {
  constructor(r, speedScale, size, ink, controllable) {
    this.pos = createVector(sun.x + r, sun.y);
    this.vel = createVector(0, -circularSpeed(r) * speedScale);
    this.size = size; this.ink = ink; this.controllable = controllable;
    this.home = r;                       // 밀당이 끝나면 돌아갈 궤도
    this.force = createVector(0, 0);
  }
  update() {
    let mul = this.controllable ? pullMul : 1;   // 통제할 수 없는 행성은 내 손길과 무관
    let steps = constrain(ceil(this.vel.mag() * 3), 4, 40);
    let edge = min(width, height) * 0.45;
    for (let k = 0; k < steps; k++) {
      let d = p5.Vector.sub(sun, this.pos);
      let r = max(d.mag(), 1);
      this.force = d.copy().setMag(pullAt(r) * mul);
      this.vel.add(p5.Vector.mult(this.force, 1 / steps));
      // 화면 끝 가까이 가면 바깥으로 나가는 속도를 부드럽게 꺾어 되돌린다
      if (r > edge) {
        let out = d.copy().mult(-1 / r);
        let vr = this.vel.dot(out);
        if (vr > 0) this.vel.sub(p5.Vector.mult(out, vr * 0.08 / steps * (r - edge) / 20));
      }
      // 내 행성만: 밀당이 끝나면 아주 천천히 원래 원 궤도로 돌아오려는 성질
      if (this.controllable) {
        let vc = circularSpeed(max(r, R0 * 0.3));
        let tangent = createVector(-d.y, d.x).normalize();
        if (tangent.dot(this.vel) < 0) tangent.mult(-1);
        this.vel.lerp(tangent.mult(vc), 0.0015 / steps);
      }
      this.vel.limit(circularSpeed(R0) * 3.2);
      this.pos.add(p5.Vector.mult(this.vel, 1 / steps));
    }
  }
  draw() {
    // 당기는 힘: 태양과 잇는 선. 셀수록 진하고 굵다
    let fNorm = constrain(this.force.mag() / pullAt(R0), 0, 5);
    stroke(255, constrain(25 + fNorm * 45, 25, 230) * this.ink);
    strokeWeight(0.6 + fNorm * 0.3);
    line(sun.x, sun.y, this.pos.x, this.pos.y);
    // 나아가는 힘: 행성 앞의 짧은 선. 빠를수록 길다
    let tip = p5.Vector.add(this.pos, p5.Vector.mult(this.vel, 14));
    stroke(235, 170 * this.ink); strokeWeight(1);
    line(this.pos.x, this.pos.y, tip.x, tip.y);
    // 행성
    stroke(240, 255 * this.ink); strokeWeight(1.4); fill(20);
    circle(this.pos.x, this.pos.y, this.size);
  }
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  init();
}

function init() {
  sun = createVector(width / 2, height / 2);
  R0 = min(width, height) * 0.3;
  GM = 2.2 * 2.2 * R0;
  mine = new Planet(R0, 1, 12, 1, true);
  // 다른 행성: 안쪽에서, 원보다 살짝 느리게 출발해 찌그러진 타원으로 돈다
  other = new Planet(R0 * 0.55, 0.88, 8, 0.6, false);
  other.pos = p5.Vector.add(sun, createVector(-R0 * 0.55, 0));
  other.vel.mult(-1);
}

// 태양이 당기는 힘 (태양 가까이선 끝없이 커지지 않게 부드럽게)
function pullAt(r) { let soft = sq(R0 * 0.18); return GM * r / pow(r * r + soft, 1.5); }
// 그 거리에서 원을 그리며 돌 수 있는 속도: 당기는 힘과 나아가는 힘이 딱 맞서는 속도
function circularSpeed(r) { return sqrt(pullAt(r) * r); }

function draw() {
  background(20);
  // 누르는 동안 태양이 서서히 더 세게 당기고, 떼면 서서히 원래대로 (내 행성에만)
  pullMul = lerp(pullMul, mouseIsPressed ? 2.2 : 1, 0.03);

  other.update();
  mine.update();
  other.draw();
  mine.draw();

  noStroke(); fill(240);
  circle(sun.x, sun.y, 10 + (pullMul - 1) * 3);
}

// 창 크기가 바뀌어도 처음부터 다시 시작하지 않고 이어간다
function windowResized() {
  let ow = width, oh = height;
  resizeCanvas(windowWidth, windowHeight);
  if (ow === width && oh === height) return;
  let s = min(width, height) / min(ow, oh);
  let oldSun = sun.copy();
  sun = createVector(width / 2, height / 2);
  for (let p of [mine, other]) {
    p.pos = p5.Vector.add(sun, p5.Vector.sub(p.pos, oldSun).mult(s));
    p.vel.mult(sqrt(s));
  }
  R0 *= s; GM *= s;
}
