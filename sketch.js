// 행성 — 태양은 당긴다. 행성은 앞으로 나아가려 한다. 그 둘이 맞서는 동안 행성은 돈다.
// 점 둘(태양, 행성)과 그 사이의 선 하나.
// 선의 진하기 = 지금 태양이 당기는 힘. 행성 앞의 짧은 선 = 행성이 나아가려는 힘(속도).
// 가까워지면 세게 당기고 빨라지고, 멀어지면 약하게 당기고 느려진다.
//
// 인터랙션
//  · 마우스 누르고 있기 : 태양이 더 세게 당긴다 → 행성이 안쪽으로 끌려 들어가며 빨라진다
//                         떼면 원래 힘으로 돌아오고, 행성은 붙은 속도로 멀리 튕겨 나갔다 다시 돌아온다

let sun, planet, vel, GM, R0, pullMul = 1;
const SUB = 4;

function setup() {
  createCanvas(windowWidth, windowHeight);
  init();
}

function init() {
  sun = createVector(width / 2, height / 2);
  R0 = min(width, height) * 0.3;
  let v0 = 2.2;
  GM = v0 * v0 * R0;                       // 이 거리에서 원 궤도가 되도록
  planet = createVector(sun.x + R0, sun.y);
  vel = createVector(0, -v0);
}

function draw() {
  background(20);

  // 누르는 동안 태양이 서서히 더 세게 당기고, 떼면 서서히 원래대로
  pullMul = lerp(pullMul, mouseIsPressed ? 3 : 1, 0.03);

  let force;
  for (let k = 0; k < SUB; k++) {
    let d = p5.Vector.sub(sun, planet);
    let r = max(d.mag(), 18);
    let g = GM * pullMul / (r * r + 40);    // 당기는 힘 (너무 가까우면 부드럽게)
    // 화면 밖으로 너무 멀어지면 바깥에서 살짝 되돌림 (사라지지 않게)
    let edge = min(width, height) * 0.48;
    if (r > edge) g += (r - edge) * 0.0006;
    force = d.copy().setMag(g);
    vel.add(p5.Vector.mult(force, 1 / SUB));
    // 아주 천천히 원 궤도로 돌아오려는 성질 (밀당이 끝나면 제자리로)
    let vc = sqrt(GM / r);
    let tangent = createVector(-d.y, d.x).normalize();
    if (tangent.dot(vel) < 0) tangent.mult(-1);
    vel.lerp(tangent.mult(vc), 0.0004);
    planet.add(p5.Vector.mult(vel, 1 / SUB));
    // 태양에 부딪히지 않게: 너무 가까우면 바깥으로 밀어냄
    if (r < 20) planet = p5.Vector.add(sun, p5.Vector.mult(d, -20 / d.mag()));
  }

  // 당기는 힘: 태양과 행성을 잇는 선. 셀수록 진하고 굵다
  let f = force.mag();
  let fNorm = constrain(f / (GM / (R0 * R0)), 0, 6);   // 평소 원 궤도일 때 = 1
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
