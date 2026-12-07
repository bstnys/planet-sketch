// 행성 — 태양은 당긴다. 행성은 앞으로 나아가려 한다. 그 둘이 맞서는 동안 행성은 돈다.
// 점 둘(태양, 행성)과 그 사이의 선 하나.
// 선의 진하기 = 지금 태양이 당기는 힘. 행성 앞의 짧은 선 = 행성이 나아가려는 힘(속도).
// 가까워지면 세게 당기고 빨라지고, 멀어지면 약하게 당기고 느려진다.
//
// 인터랙션
//  · 마우스 누르고 있기 : 태양이 더 세게 당긴다 → 행성이 안쪽으로 끌려 들어가며 빨라진다
//                         떼면 원래 힘으로 돌아오고, 행성은 붙은 속도로 멀리 튕겨 나갔다 다시 돌아온다

let sun, planet, vel, GM, R0, pullMul = 1;

function setup() {
  createCanvas(windowWidth, windowHeight);
  init();
}

function init() {
  sun = createVector(width / 2, height / 2);
  R0 = min(width, height) * 0.3;
  let v0 = 2.2;
  GM = v0 * v0 * R0;
  planet = createVector(sun.x + R0, sun.y);
  vel = createVector(0, -circularSpeed(R0)); // 이 거리에서 딱 원 궤도가 되는 속도
}

// 태양이 당기는 힘 (태양 가까이선 끝없이 커지지 않게 부드럽게)
function pullAt(r) { let soft = sq(R0 * 0.18); return GM * r / pow(r * r + soft, 1.5); }
// 그 거리에서 원을 그리며 돌 수 있는 속도: 당기는 힘과 나아가는 힘이 딱 맞서는 속도
function circularSpeed(r) { return sqrt(pullAt(r) * r); }

function draw() {
  background(20);

  // 누르는 동안 태양이 서서히 더 세게 당기고, 떼면 서서히 원래대로
  pullMul = lerp(pullMul, mouseIsPressed ? 2.2 : 1, 0.03);

  // 빠를수록 잘게 나눠 계산해서 가까이 스칠 때도 계산이 튀지 않게
  let steps = constrain(ceil(vel.mag() * 3), 4, 40);
  let edge = min(width, height) * 0.45;
  let force;
  for (let k = 0; k < steps; k++) {
    let d = p5.Vector.sub(sun, planet);
    let r = max(d.mag(), 1);
    let g = pullAt(r) * pullMul;
    force = d.copy().setMag(g);
    vel.add(p5.Vector.mult(force, 1 / steps));
    // 화면 끝 가까이 가면 바깥으로 나가는 속도를 부드럽게 꺾어 되돌린다 (사라지지 않게)
    if (r > edge) {
      let out = d.copy().mult(-1 / r);
      let vr = vel.dot(out);
      if (vr > 0) vel.sub(p5.Vector.mult(out, vr * 0.08 / steps * (r - edge) / 20));
    }
    // 아주 천천히 원 궤도로 돌아오려는 성질 (밀당이 끝나면 제자리로)
    let vc = circularSpeed(max(r, R0 * 0.3));
    let tangent = createVector(-d.y, d.x).normalize();
    if (tangent.dot(vel) < 0) tangent.mult(-1);
    vel.lerp(tangent.mult(vc), 0.0015 / steps);
    vel.limit(circularSpeed(R0) * 3.2);          // 아무리 끌려가도 지나치게 빨라지지 않게
    planet.add(p5.Vector.mult(vel, 1 / steps));
  }

  // 당기는 힘: 태양과 행성을 잇는 선. 셀수록 진하고 굵다
  let f = force.mag();
  let fNorm = constrain(f / pullAt(R0), 0, 5);   // 평소 원 궤도일 때 = 1
  stroke(255, constrain(25 + fNorm * 45, 25, 230));
  strokeWeight(0.6 + fNorm * 0.35);
  line(sun.x, sun.y, planet.x, planet.y);

  // 나아가는 힘: 행성 앞의 짧은 선. 빠를수록 길다
  let tip = p5.Vector.add(planet, p5.Vector.mult(vel, 14));
  stroke(235, 170); strokeWeight(1);
  line(planet.x, planet.y, tip.x, tip.y);

  // 태양과 행성
  noStroke(); fill(240);
  circle(sun.x, sun.y, 10 + (pullMul - 1) * 3);
  stroke(240); strokeWeight(1.4); fill(20);
  circle(planet.x, planet.y, 12);
}

// 창 크기가 바뀌어도 처음부터 다시 시작하지 않고 이어간다
function windowResized() {
  let ow = width, oh = height;
  resizeCanvas(windowWidth, windowHeight);
  if (ow === width && oh === height) return;
  let s = min(width, height) / min(ow, oh);
  let oldSun = sun.copy();
  sun = createVector(width / 2, height / 2);
  planet = p5.Vector.add(sun, p5.Vector.sub(planet, oldSun).mult(s));
  vel.mult(sqrt(s));
  R0 *= s; GM = GM * s;
}
