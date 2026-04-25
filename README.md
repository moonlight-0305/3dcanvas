

Isometric 2.5D Canvas Engine v1.0
개요
Isometric 2.5D Canvas Engine은 순수 HTML5 Canvas API만을 사용하여 2.5D 등각 투영(Isometric Projection) 그래픽을 구현하는 JavaScript 게임 엔진입니다. WebGL이나 외부 라이브러리 없이도 풍부한 시각 효과와 게임 로직을 구현할 수 있도록 설계되었습니다.

주요 특징
순수 Canvas 2D API 기반 — 별도의 그래픽 라이브러리 의존성 없음
등각 투영 시스템 — 3D 좌표를 2D 화면에 자연스럽게 매핑
자동 깊이 정렬(Z-Sorting) — 객체들이 올바른 순서로 렌더링
동적 조명 시스템 — 점 광원, 방향 광원, 주변광 지원
파티클 시스템 — 불꽃, 연기, 폭발 등 다양한 효과
물리 시뮬레이션 — 중력, 충돌, 마찰 처리
경로 탐색(A*) — 장애물을 피해 최적 경로 계산
60FPS 타겟 최적화 — 오브젝트 풀링 및 효율적인 렌더링
목차
설치 및 기본 설정
핵심 개념
엔진 코어
수학 유틸리티
등각 투영 시스템
카메라 시스템
엔티티와 컴포넌트
스프라이트와 애니메이션
물리 시스템
조명 시스템
파티클 시스템
타일맵 시스템
입력 시스템
오디오 시스템
트윈 애니메이션
포스트 프로세싱
화면 전환 효과
경로 탐색
씬 관리
성능 최적화 가이드
전체 예제
API 레퍼런스
설치 및 기본 설정
브라우저에서 직접 사용
html


<!DOCTYPE html>
<html>
<head>
    <title>Isometric 2.5D Game</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            overflow: hidden;
            background: #000;
        }
        #game-container {
            width: 100vw;
            height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
        }
        canvas {
            image-rendering: pixelated;
            image-rendering: crisp-edges;
        }
    </style>
</head>
<body>
    <div id="game-container"></div>
    <script src="isometric-engine.js"></script>
    <script src="game.js"></script>
</body>
</html>
모듈로 사용
javascript


// CommonJS
const Isometric25D = require('./isometric-engine.js');
// ES6 Module (별도 래퍼 필요)
import Isometric25D from './isometric-engine.js';
기본 초기화
javascript


// 엔진 인스턴스 생성
const engine = new Isometric25D.Engine({
    width: 1280,           // 캔버스 너비
    height: 720,           // 캔버스 높이
    backgroundColor: '#1a1a2e',  // 배경색
    targetFPS: 60,         // 목표 프레임레이트
    showDebug: true,       // 디버그 정보 표시
    autoResize: true       // 창 크기에 맞춰 자동 리사이즈
});
// DOM에 캔버스 추가
engine.appendTo('#game-container');
// 게임 시작
engine.start();
핵심 개념
등각 투영(Isometric Projection)이란?
등각 투영은 3D 공간을 2D 평면에 표현하는 방식 중 하나입니다. 세 축(X, Y, Z)이 서로 120도 각도를 이루며, 모든 축의 스케일이 동일하게 유지됩니다. 이를 통해 진정한 3D 렌더링 없이도 입체감 있는 화면을 구현할 수 있습니다.



        Z (높이)
        │
        │
        ┼─────── Y
       ╱
      ╱
     X
좌표계
엔진은 두 가지 좌표계를 사용합니다:

좌표계	설명	용도
월드 좌표 (World)	3D 공간의 논리적 위치 (x, y, z)	게임 로직, 물리 계산
스크린 좌표 (Screen)	2D 캔버스의 픽셀 위치 (x, y)	렌더링, UI, 입력 처리
javascript


// 월드 좌표 → 스크린 좌표 변환
const screenPos = projection.worldToScreen(worldX, worldY, worldZ);
// 스크린 좌표 → 월드 좌표 변환 (Z=0 평면 기준)
const worldPos = projection.screenToWorld(screenX, screenY, 0);
깊이 정렬(Z-Sorting)
등각 투영에서는 객체들이 올바른 순서로 그려져야 합니다. 화면 뒤쪽에 있는 객체가 먼저 그려지고, 앞쪽 객체가 나중에 그려져야 가려짐이 올바르게 표현됩니다.

javascript


// 깊이 값 계산 (값이 작을수록 먼저 렌더링)
const depth = projection.calculateDepth(worldX, worldY, worldZ);
// depth = worldX + worldY + worldZ * 0.001
엔티티-컴포넌트 패턴
엔진은 게임 객체를 엔티티(Entity)와 컴포넌트(Component)로 분리합니다:

엔티티: 게임 세계에 존재하는 모든 객체의 기본 단위
컴포넌트: 엔티티에 특정 기능을 부여하는 모듈
javascript


// 엔티티 생성
const player = new Isometric25D.Entity({ x: 5, y: 5, z: 0 });
// 컴포넌트 추가
player.addComponent('sprite', new Isometric25D.SpriteComponent({ ... }));
player.addComponent('physics', new Isometric25D.PhysicsComponent({ ... }));
player.addComponent('animation', new Isometric25D.AnimationComponent({ ... }));
엔진 코어
IsometricEngine 클래스
게임 엔진의 중심 클래스로, 게임 루프, 씬 관리, 시스템 통합을 담당합니다.

생성자 옵션
javascript


const engine = new Isometric25D.Engine({
    canvas: existingCanvas,        // 기존 캔버스 요소 (선택사항)
    width: 1280,                   // 캔버스 너비
    height: 720,                   // 캔버스 높이
    backgroundColor: '#1a1a2e',    // 배경색
    targetFPS: 60,                 // 목표 FPS
    showDebug: false,              // 디버그 오버레이 표시
    autoResize: false              // 부모 요소에 맞춰 자동 리사이즈
});
주요 속성
속성	타입	설명
canvas	HTMLCanvasElement	렌더링 대상 캔버스
ctx	CanvasRenderingContext2D	2D 렌더링 컨텍스트
width, height	number	캔버스 크기
currentScene	Scene	현재 활성 씬
input	InputManager	입력 관리자
audio	AudioManager	오디오 관리자
tweens	TweenManager	트윈 애니메이션 관리자
fps	number	현재 프레임레이트
deltaTime	number	프레임 간 시간 (초)
running	boolean	게임 루프 실행 상태
paused	boolean	일시정지 상태
주요 메서드
javascript


// 게임 루프 제어
engine.start();         // 게임 시작
engine.stop();          // 게임 정지
engine.pause();         // 일시정지
engine.resume();        // 재개
// 씬 관리
engine.addScene('main', new Scene('main'));
engine.switchScene('main');
// 크기 조절
engine.setSize(1920, 1080);
// DOM 연동
engine.appendTo('#container');
engine.appendTo(document.body);
// 스크린샷
const imageData = engine.captureScreenshot();  // data:image/png;base64,...
콜백 훅
javascript


// 업데이트 전후 처리
engine.onPreUpdate = (deltaTime) => {
    // 물리 업데이트 전 처리
};
engine.onPostUpdate = (deltaTime) => {
    // 모든 업데이트 후 처리
};
// 렌더링 전후 처리
engine.onPreRender = (ctx) => {
    // 씬 렌더링 전 배경 등 처리
};
engine.onPostRender = (ctx) => {
    // 씬 렌더링 후 UI 오버레이 등 처리
};
게임 루프 구조


┌─────────────────────────────────────────────────────────────┐
│                      Game Loop (60 FPS)                      │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  1. 시간 계산 (deltaTime)                                    │
│     └─ 프레임 드랍 방지: max 0.25초                          │
│                                                              │
│  2. FPS 측정                                                 │
│     └─ 1초마다 프레임 카운트 집계                            │
│                                                              │
│  3. Fixed Update (물리)                                      │
│     └─ 고정 시간 간격 (1/60초)                               │
│     └─ 여러 번 실행될 수 있음 (accumulator 기반)             │
│                                                              │
│  4. Variable Update                                          │
│     ├─ onPreUpdate 콜백                                      │
│     ├─ Tween 애니메이션 업데이트                             │
│     ├─ 입력의 월드 좌표 갱신                                 │
│     ├─ 현재 씬 업데이트                                      │
│     │   ├─ 카메라 업데이트                                   │
│     │   ├─ 엔티티 업데이트                                   │
│     │   └─ 파티클 업데이트                                   │
│     └─ onPostUpdate 콜백                                     │
│                                                              │
│  5. Render                                                   │
│     ├─ 화면 클리어 (배경색)                                  │
│     ├─ onPreRender 콜백                                      │
│     ├─ 씬 렌더링                                             │
│     │   ├─ 조명맵 생성                                       │
│     │   ├─ 배경 레이어                                       │
│     │   ├─ 타일맵                                            │
│     │   ├─ 메인 레이어 (깊이 정렬)                           │
│     │   ├─ 파티클                                            │
│     │   ├─ 조명맵 적용                                       │
│     │   ├─ 전경 레이어                                       │
│     │   └─ UI 레이어                                         │
│     ├─ onPostRender 콜백                                     │
│     └─ 디버그 정보 (선택적)                                  │
│                                                              │
│  6. 입력 상태 정리                                           │
│     └─ JustPressed/JustReleased 플래그 초기화                │
│                                                              │
│  7. requestAnimationFrame으로 다음 프레임 예약               │
│                                                              │
└─────────────────────────────────────────────────────────────┘
수학 유틸리티
Utils 객체
게임 개발에 필요한 수학 함수들을 제공합니다.

기본 수학 함수
javascript


const { Utils } = Isometric25D;
// 선형 보간 (Linear Interpolation)
Utils.lerp(0, 100, 0.5);  // 50
Utils.lerp(0, 100, 0.25); // 25
// 값 제한 (Clamp)
Utils.clamp(150, 0, 100);  // 100
Utils.clamp(-10, 0, 100);  // 0
Utils.clamp(50, 0, 100);   // 50
// 거리 계산
Utils.distance(0, 0, 3, 4);           // 5 (2D)
Utils.distance3D(0, 0, 0, 1, 2, 2);   // 3 (3D)
// 각도 변환
Utils.degToRad(180);  // Math.PI
Utils.radToDeg(Math.PI);  // 180
랜덤 함수
javascript


// 범위 내 랜덤 실수
Utils.randomRange(0, 100);     // 0 ~ 100 사이의 실수
// 범위 내 랜덤 정수
Utils.randomInt(1, 6);         // 1, 2, 3, 4, 5, 6 중 하나
// 배열에서 랜덤 선택
Utils.randomChoice(['a', 'b', 'c']);  // 'a', 'b', 'c' 중 하나
이징 함수 (Easing Functions)
애니메이션의 가속/감속을 제어하는 함수들입니다.

javascript


const { easing } = Utils;
// 선형 (가속 없음)
easing.linear(t);
// 2차 곡선
easing.easeInQuad(t);     // 느리게 시작
easing.easeOutQuad(t);    // 느리게 끝남
easing.easeInOutQuad(t);  // 느리게 시작하고 끝남
// 3차 곡선 (더 극적인 가속)
easing.easeInCubic(t);
easing.easeOutCubic(t);
easing.easeInOutCubic(t);
// 탄성 효과
easing.easeInElastic(t);   // 시작할 때 튕김
easing.easeOutElastic(t);  // 끝날 때 튕김
// 바운스 효과
easing.easeOutBounce(t);   // 공이 튀듯이 멈춤
이징 함수 시각화:



easeInQuad:        easeOutQuad:       easeInOutQuad:
    ╱                   ─╮                 ╭─╮
   ╱                   ╱                  ╱   ╲
  ╱                   ╱                  ╱     ╲
 ╱                   ╱                  ╱       ╲
──                  ─                  ──         ──
easeOutElastic:    easeOutBounce:
   ╭─╮               ╭╮ ╭╮
  ╱  │              ╱ ╰╮│╰─
 ╱   ╰──           ╱   ╰╯
╱                 ╱
색상 유틸리티
javascript


const { color } = Utils;
// RGB ↔ HEX 변환
color.rgbToHex(255, 128, 0);        // '#ff8000'
color.hexToRgb('#ff8000');          // { r: 255, g: 128, b: 0 }
// HSL → RGB 변환
color.hslToRgb(0.5, 1, 0.5);        // { r: 0, g: 255, b: 255 } (청록색)
// 색상 보간
color.lerpColor('#ff0000', '#0000ff', 0.5);  // 중간색 (보라)
color.lerpColor(
    { r: 255, g: 0, b: 0 },
    { r: 0, g: 0, b: 255 },
    0.5
);  // { r: 127, g: 0, b: 127 }
// RGBA 문자열 생성
color.rgba(255, 128, 0, 0.5);  // 'rgba(255, 128, 0, 0.5)'
오브젝트 풀링
반복적인 객체 생성/삭제의 가비지 컬렉션 부담을 줄입니다.

javascript


// 풀 생성
const bulletPool = Utils.createObjectPool(
    () => new Bullet(),  // 팩토리 함수
    100                  // 초기 크기
);
// 객체 획득
const bullet = bulletPool.acquire();
bullet.init(x, y, direction);
// 객체 반환 (재사용을 위해)
bulletPool.release(bullet);
// 모든 활성 객체 반환
bulletPool.releaseAll();
// 상태 확인
bulletPool.getActiveCount();  // 현재 사용 중인 객체 수
bulletPool.getPoolSize();     // 풀에 대기 중인 객체 수
Vector2 클래스
2D 벡터 연산을 위한 클래스입니다.

javascript


const { Vector2 } = Isometric25D;
// 생성
const v1 = new Vector2(10, 20);
const v2 = new Vector2(5, 5);
// 기본 연산 (원본 수정)
v1.add(v2);          // v1 = (15, 25)
v1.sub(v2);          // v1 = (10, 20)
v1.multiply(2);      // v1 = (20, 40)
v1.divide(2);        // v1 = (10, 20)
// 벡터 속성
v1.length();         // 벡터의 크기
v1.lengthSquared();  // 크기의 제곱 (sqrt 없이 빠름)
v1.angle();          // 벡터의 방향 (라디안)
// 변환
v1.normalize();      // 단위 벡터로 변환
v1.rotate(Math.PI);  // 회전
v1.lerp(v2, 0.5);    // 선형 보간
// 계산
v1.dot(v2);          // 내적
v1.cross(v2);        // 외적 (2D에서는 스칼라)
v1.distanceTo(v2);   // 두 점 사이 거리
// 복사
const v3 = v1.clone();  // 새 인스턴스 생성
v1.copy(v2);            // v2 값을 v1에 복사
// 정적 메서드 (원본 유지, 새 인스턴스 반환)
const sum = Vector2.add(v1, v2);
const diff = Vector2.sub(v1, v2);
const scaled = Vector2.multiply(v1, 2);
// 각도에서 벡터 생성
const direction = Vector2.fromAngle(Math.PI / 4, 100);  // 45도 방향, 길이 100
Vector3 클래스
3D 벡터 연산을 위한 클래스입니다. 월드 좌표계에서 사용됩니다.

javascript


const { Vector3 } = Isometric25D;
// 생성
const pos = new Vector3(10, 20, 30);
const vel = new Vector3(1, 0, 0);
// 기본 연산
pos.add(vel);
pos.sub(vel);
pos.multiply(2);
pos.divide(2);
// 벡터 속성
pos.length();
pos.lengthSquared();
pos.normalize();
// 3D 특화 연산
const cross = pos.cross(vel);  // 외적 (3D에서는 벡터)
const dot = pos.dot(vel);      // 내적
// 보간 및 거리
pos.lerp(vel, 0.5);
pos.distanceTo(vel);
// 정적 메서드
const sum = Vector3.add(pos, vel);
const diff = Vector3.sub(pos, vel);
const scaled = Vector3.multiply(pos, 2);
등각 투영 시스템
IsometricProjection 클래스
3D 월드 좌표와 2D 스크린 좌표 간의 변환을 담당합니다.

생성자 옵션
javascript


const projection = new Isometric25D.IsometricProjection({
    angle: 30,           // 투영 각도 (기본: 30도)
    tileWidth: 64,       // 타일 너비 (픽셀)
    tileHeight: 32,      // 타일 높이 (픽셀)
    heightScale: 0.5     // Z축 스케일 배율
});
좌표 변환
javascript


// 3D → 2D 변환
const screenPos = projection.worldToScreen(worldX, worldY, worldZ);
// 반환: Vector2 { x: screenX, y: screenY }
// 2D → 3D 변환 (Z=0 평면 기준)
const worldPos = projection.screenToWorld(screenX, screenY, 0);
// 반환: Vector3 { x: worldX, y: worldY, z: 0 }
// 타일 그리드 좌표 ↔ 스크린 좌표
const tileScreen = projection.tileToScreen(tileX, tileY, tileZ);
const tile = projection.screenToTile(screenX, screenY, 0);
// 반환: { x: tileX, y: tileY, z: tileZ }
깊이 계산
javascript


// 렌더링 순서를 위한 깊이 값 계산
const depth = projection.calculateDepth(worldX, worldY, worldZ);
// 깊이 값이 작을수록 먼저 (뒤에) 렌더링됨
// 공식: depth = worldX + worldY + worldZ * 0.001
설정 변경
javascript


// 타일 크기 변경
projection.setTileSize(128, 64);
// 투영 각도 변경
projection.setAngle(45);
등각 투영 수학


월드 좌표 (x, y, z)를 스크린 좌표 (sx, sy)로 변환:
sx = (x - y) * (tileWidth / 2)
sy = (x + y) * (tileHeight / 2) - z * tileHeight * heightScale
역변환 (스크린 → 월드, z=0 가정):
x = (sx / (tileWidth/2) + sy / (tileHeight/2)) / 2
y = (sy / (tileHeight/2) - sx / (tileWidth/2)) / 2
시각적 표현:



              Z
              │
              │
       ┌──────┼──────┐
      ╱│      │     ╱│
     ╱ │      │    ╱ │
    ┌──┼──────┼───┐  │
    │  │      │   │  │
    │  │      ┼───│──┼─── Y
    │  │     ╱    │  │
    │  └────╱─────┼──┘
    │     ╱       │ ╱
    │    ╱        │╱
    └───╱─────────┘
       ╱
      X
      ↓ 등각 투영 변환 ↓
         ◇ (스크린)
        ╱ ╲
       ╱   ╲
      ◇     ◇
       ╲   ╱
        ╲ ╱
         ◇
카메라 시스템
Camera 클래스
게임 세계를 보는 시점을 제어합니다. 스크롤, 줌, 흔들림 효과, 타겟 추적 등을 지원합니다.

생성자 옵션
javascript


const camera = new Isometric25D.Camera({
    x: 0,                  // 초기 X 위치 (월드 좌표)
    y: 0,                  // 초기 Y 위치
    z: 0,                  // 초기 Z 위치
    viewportWidth: 800,    // 뷰포트 너비
    viewportHeight: 600,   // 뷰포트 높이
    zoom: 1,               // 초기 줌 레벨
    minZoom: 0.25,         // 최소 줌
    maxZoom: 4,            // 최대 줌
    smoothness: 0.1,       // 이동 부드러움 (0~1)
    bounds: {              // 이동 경계 (선택)
        minX: 0,
        minY: 0,
        maxX: 1000,
        maxY: 1000
    },
    followDeadzone: {      // 팔로우 데드존 (선택)
        x: 50,
        y: 50
    }
});
위치 제어
javascript


// 부드러운 이동 (목표 위치 설정)
camera.moveTo(worldX, worldY, worldZ);
// 즉시 이동
camera.setPosition(worldX, worldY, worldZ);
// 현재 위치 접근
console.log(camera.position.x, camera.position.y, camera.position.z);
console.log(camera.targetPosition.x, camera.targetPosition.y);
줌 제어
javascript


// 줌 레벨 설정
camera.setZoom(2);           // 2배 줌
camera.setZoom(0.5, true);   // 즉시 적용
// 상대적 줌 조절
camera.zoomBy(0.1);   // 줌 인
camera.zoomBy(-0.1);  // 줌 아웃
// 현재 줌 레벨
console.log(camera.zoom);
console.log(camera.targetZoom);
타겟 추적
javascript


// 엔티티 따라가기
camera.follow(playerEntity);
// 오프셋 지정
camera.follow(playerEntity, new Vector3(0, 0, 50));
// 추적 중지
camera.unfollow();
// 데드존: 타겟이 이 범위를 벗어나야 카메라가 움직임
camera.followDeadzone = { x: 100, y: 100 };
화면 흔들림
javascript


// 흔들림 효과
camera.shake(intensity, duration);
camera.shake(10, 0.5);  // 강도 10, 0.5초 동안
// 피격, 폭발 등에 사용
function onPlayerHit() {
    camera.shake(5, 0.2);
}
좌표 변환
javascript


// 월드 → 스크린 (카메라 적용)
const screenPos = camera.worldToScreen(projection, worldX, worldY, worldZ);
// 스크린 → 월드 (카메라 적용)
const worldPos = camera.screenToWorld(projection, screenX, screenY, worldZ);
// 화면에 보이는지 확인
const isVisible = camera.isVisible(
    projection,
    worldX, worldY, worldZ,
    objectWidth, objectHeight
);
뷰포트 설정
javascript


// 뷰포트 크기 변경 (창 리사이즈 시)
camera.setViewport(newWidth, newHeight);
카메라 업데이트
씬에서 자동으로 호출됩니다:

javascript


// 매 프레임 호출 (씬에서 자동)
camera.update(deltaTime);
// 처리 순서:
// 1. followTarget이 있으면 목표 위치 갱신
// 2. position을 targetPosition으로 부드럽게 보간
// 3. zoom을 targetZoom으로 부드럽게 보간
// 4. bounds가 있으면 경계 제한 적용
// 5. 흔들림 효과 처리
엔티티와 컴포넌트
Entity 클래스
게임 세계의 모든 객체를 표현하는 기본 단위입니다.

생성자 옵션
javascript


const entity = new Isometric25D.Entity({
    x: 0,           // X 위치
    y: 0,           // Y 위치
    z: 0,           // Z 위치 (높이)
    width: 32,      // 너비
    height: 32,     // 높이
    depth: 32,      // 깊이 (Z축)
    rotation: 0,    // 회전 (라디안)
    scaleX: 1,      // X 스케일
    scaleY: 1,      // Y 스케일
    alpha: 1,       // 투명도 (0~1)
    visible: true,  // 가시성
    zIndex: 0,      // 같은 깊이에서의 렌더링 우선순위
    tags: ['enemy', 'boss']  // 태그 배열
});
주요 속성
javascript


entity.id;              // 고유 ID (자동 생성)
entity.position;        // Vector3 (x, y, z)
entity.velocity;        // Vector3 (속도)
entity.acceleration;    // Vector3 (가속도)
entity.rotation;        // 회전 (라디안)
entity.scale;           // Vector2 (scaleX, scaleY)
entity.alpha;           // 투명도
entity.visible;         // 가시성
entity.active;          // 활성 상태 (false면 업데이트 안 됨)
entity.scene;           // 소속된 씬
entity.components;      // Map<string, Component>
entity.tags;            // Set<string>
컴포넌트 관리
javascript


// 컴포넌트 추가
entity.addComponent('sprite', new SpriteComponent({ ... }));
entity.addComponent('physics', new PhysicsComponent({ ... }));
// 컴포넌트 가져오기
const sprite = entity.getComponent('sprite');
const physics = entity.getComponent('physics');
// 컴포넌트 제거
entity.removeComponent('physics');
태그 시스템
태그를 사용하면 엔티티를 그룹으로 관리하고 쉽게 검색할 수 있습니다.

javascript


// 태그 관리
entity.addTag('enemy');
entity.addTag('flying');
entity.removeTag('flying');
// 태그 확인
if (entity.hasTag('enemy')) {
    // 적 처리
}
// 씬에서 태그로 검색
const enemies = scene.getEntitiesByTag('enemy');
const projectiles = scene.getEntitiesByTag('projectile');
업데이트 및 렌더링
javascript


// 매 프레임 자동 호출
entity.update(deltaTime);  // 물리 + 컴포넌트 업데이트
entity.render(ctx, camera, projection);  // 컴포넌트 렌더링
// 깊이 값 계산 (렌더링 순서용)
const depth = entity.getDepth(projection);
// 스크린 좌표 얻기
const screenPos = entity.getScreenPosition(camera, projection);
생명주기
javascript


// 엔티티 파괴
entity.destroy();  // 모든 컴포넌트 정리 + 씬에서 제거
// 재사용을 위한 리셋
entity.reset();  // 위치, 속도 등 초기화
컴포넌트 인터페이스
모든 컴포넌트는 다음 인터페이스를 따릅니다:

javascript


class CustomComponent {
    constructor(options) {
        this.entity = null;  // 소속 엔티티 (자동 설정)
        // ... 옵션 처리
    }
    // 선택적: 엔티티에 추가될 때 호출
    init() {
        // 초기화 로직
    }
    // 선택적: 매 프레임 호출
    update(deltaTime) {
        // 업데이트 로직
    }
    // 선택적: 매 프레임 호출
    render(ctx, camera, projection) {
        // 렌더링 로직
    }
    // 선택적: 컴포넌트 제거 시 호출
    destroy() {
        // 정리 로직
    }
}
스프라이트와 애니메이션
SpriteComponent 클래스
이미지를 렌더링하는 컴포넌트입니다. 스프라이트 시트 지원, 그림자 렌더링, 색상 틴트 등의 기능을 제공합니다.

생성자 옵션
javascript


const sprite = new Isometric25D.SpriteComponent({
    image: loadedImage,     // HTMLImageElement
    frameWidth: 64,         // 스프라이트 시트 프레임 너비
    frameHeight: 64,        // 스프라이트 시트 프레임 높이
    currentFrame: 0,        // 현재 프레임 인덱스
    pivotX: 0.5,            // 피벗 X (0~1, 0.5 = 중앙)
    pivotY: 1,              // 피벗 Y (0~1, 1 = 하단)
    flipX: false,           // X축 뒤집기
    flipY: false,           // Y축 뒤집기
    tint: '#ff0000',        // 색상 틴트 (선택)
    castShadow: true,       // 그림자 표시
    shadowColor: 'rgba(0, 0, 0, 0.3)',
    shadowBlur: 0,
    shadowOffsetY: 0
});
entity.addComponent('sprite', sprite);
스프라이트 시트 프레임
javascript


// 프레임 변경
sprite.setFrame(5);  // 6번째 프레임 (0-indexed)
// 이미지 변경
sprite.setImage(newImage);
// 현재 프레임
console.log(sprite.currentFrame);
스프라이트 시트 프레임 계산:



스프라이트 시트:
┌────┬────┬────┬────┐
│ 0  │ 1  │ 2  │ 3  │  frameWidth: 64
├────┼────┼────┼────┤  frameHeight: 64
│ 4  │ 5  │ 6  │ 7  │  image.width: 256
├────┼────┼────┼────┤
│ 8  │ 9  │ 10 │ 11 │
└────┴────┴────┴────┘
currentFrame = 6
framesPerRow = image.width / frameWidth = 4
frameX = (currentFrame % framesPerRow) * frameWidth = 128
frameY = Math.floor(currentFrame / framesPerRow) * frameHeight = 64
피벗 포인트
피벗은 스프라이트의 기준점을 결정합니다:



pivotX: 0, pivotY: 0    pivotX: 0.5, pivotY: 0.5   pivotX: 0.5, pivotY: 1
┌────────┐              ┌────────┐                  ┌────────┐
│⊙       │              │        │                  │        │
│        │              │   ⊙    │                  │        │
│        │              │        │                  │   ⊙    │
└────────┘              └────────┘                  └────────┘
좌상단 기준             중앙 기준                    하단 중앙 기준
                                                   (캐릭터에 적합)
AnimationComponent 클래스
스프라이트 애니메이션을 제어합니다. SpriteComponent와 함께 사용합니다.

생성자 옵션
javascript


const animation = new Isometric25D.AnimationComponent({
    speed: 1  // 재생 속도 배율
});
entity.addComponent('animation', animation);
애니메이션 정의
javascript


// 애니메이션 추가
animation.addAnimation('idle', {
    frames: [0, 1, 2, 3],      // 프레임 인덱스 배열
    frameRate: 8,              // 초당 프레임 수
    loop: true,                // 반복 여부
    pingPong: false            // 왕복 재생 여부
});
animation.addAnimation('walk', {
    frames: [4, 5, 6, 7, 8, 9],
    frameRate: 12,
    loop: true
});
animation.addAnimation('attack', {
    frames: [10, 11, 12, 13, 14],
    frameRate: 15,
    loop: false  // 한 번만 재생
});
animation.addAnimation('death', {
    frames: [20, 21, 22, 23, 24],
    frameRate: 10,
    loop: false
});
애니메이션 재생
javascript


// 재생
animation.play('idle');
animation.play('walk');
animation.play('attack', true);  // 강제 재시작
// 제어
animation.pause();
animation.resume();
animation.stop();
// 상태 확인
animation.getCurrentAnimation();  // 'walk'
animation.getIsPlaying();         // true
콜백
javascript


// 애니메이션 완료 시 (loop: false일 때)
animation.onComplete = (animationName) => {
    if (animationName === 'attack') {
        animation.play('idle');
    }
};
// 프레임 변경 시
animation.onFrameChange = (frameIndex, animationName) => {
    if (animationName === 'attack' && frameIndex === 3) {
        // 3번째 프레임에서 데미지 적용
        applyDamage();
    }
};
속도 조절
javascript


animation.speed = 2;    // 2배속
animation.speed = 0.5;  // 절반 속도
물리 시스템
PhysicsComponent 클래스
간단한 물리 시뮬레이션을 제공합니다. 중력, 충돌, 마찰, 탄성 등을 처리합니다.

생성자 옵션
javascript


const physics = new Isometric25D.PhysicsComponent({
    mass: 1,                 // 질량
    friction: 0.1,           // 마찰 계수 (0~1)
    bounce: 0.5,             // 탄성 계수 (0~1)
    gravity: 980,            // 중력 가속도 (픽셀/초²)
    
    collisionEnabled: true,  // 충돌 활성화
    collisionLayer: 1,       // 충돌 레이어 (비트 플래그)
    collisionMask: 0xFFFFFF, // 충돌할 레이어 마스크
    
    hitboxOffsetX: 0,        // 히트박스 X 오프셋
    hitboxOffsetY: 0,        // 히트박스 Y 오프셋
    hitboxWidth: null,       // 히트박스 너비 (null = 엔티티 크기)
    hitboxHeight: null,      // 히트박스 높이
    
    groundLevel: 0           // 바닥 Z 좌표
});
entity.addComponent('physics', physics);
힘 적용
javascript


// 지속적인 힘 (매 프레임 누적)
physics.applyForce(forceX, forceY, forceZ);
physics.applyForce(100, 0, 0);  // X 방향 힘
// 즉각적인 충격 (속도 직접 변경)
physics.applyImpulse(impulseX, impulseY, impulseZ);
physics.applyImpulse(0, 0, 500);  // 위로 튕김
// 점프
if (physics.grounded) {
    physics.jump(400);  // 점프 힘
}
상태 확인
javascript


// 바닥에 있는지 확인
if (physics.grounded) {
    // 걷기/달리기 가능
}
// 히트박스 가져오기
const hitbox = physics.getHitbox();
// { x, y, width, height }
충돌 검사
javascript


// 두 PhysicsComponent 간 충돌 검사
const otherPhysics = otherEntity.getComponent('physics');
if (physics.checkCollision(otherPhysics)) {
    // 충돌 처리
    handleCollision(entity, otherEntity);
}
충돌 레이어
javascript


// 레이어 상수 정의
const LAYER = {
    PLAYER: 1,      // 0001
    ENEMY: 2,       // 0010
    PROJECTILE: 4,  // 0100
    ITEM: 8         // 1000
};
// 플레이어: 적, 아이템과 충돌
playerPhysics.collisionLayer = LAYER.PLAYER;
playerPhysics.collisionMask = LAYER.ENEMY | LAYER.ITEM;
// 적: 플레이어, 발사체와 충돌
enemyPhysics.collisionLayer = LAYER.ENEMY;
enemyPhysics.collisionMask = LAYER.PLAYER | LAYER.PROJECTILE;
// 발사체: 적과만 충돌
bulletPhysics.collisionLayer = LAYER.PROJECTILE;
bulletPhysics.collisionMask = LAYER.ENEMY;
물리 계산 과정


매 프레임:
1. 중력 적용: forces.z -= gravity * mass (공중일 때)
2. 가속도 계산: acceleration = forces / mass
3. 속도 업데이트: velocity += acceleration * deltaTime
4. 위치 업데이트: position += velocity * deltaTime
5. 마찰 적용: velocity.x/y *= (1 - friction) (바닥일 때)
6. 바닥 충돌: position.z < groundLevel이면 반사
7. 힘 초기화: forces = (0, 0, 0)
조명 시스템
LightingSystem 클래스
동적 조명 효과를 제공합니다. 점 광원, 방향 광원, 주변광을 지원하며, 조명 맵을 생성하여 씬에 적용합니다.

기본 사용
javascript


// 씬에는 이미 lightingSystem이 포함되어 있음
const lights = scene.lightingSystem;
// 주변광 설정
lights.ambientLight.intensity = 0.2;
lights.ambientLight.color = { r: 50, g: 50, b: 80 };
// 조명 추가
const sunLight = new Isometric25D.DirectionalLight({ ... });
lights.addLight(sunLight);
// 조명 제거
lights.removeLight(sunLight);
AmbientLight 클래스
모든 곳에 균일하게 적용되는 기본 조명입니다.

javascript


const ambient = new Isometric25D.AmbientLight({
    intensity: 0.3,                    // 강도 (0~1)
    color: { r: 100, g: 100, b: 150 }  // 색상 (약간 푸른빛)
});
// 씬의 기본 주변광 수정
scene.lightingSystem.ambientLight.intensity = 0.2;
DirectionalLight 클래스
태양광처럼 모든 곳에 같은 방향으로 비추는 광원입니다.

javascript


const sun = new Isometric25D.DirectionalLight({
    intensity: 0.8,
    color: { r: 255, g: 240, b: 200 },  // 따뜻한 햇빛
    directionX: -1,   // 빛이 오는 방향 (정규화됨)
    directionY: -1,
    directionZ: -1
});
scene.lightingSystem.addLight(sun);
// 그림자 방향 얻기
const shadowDir = sun.getShadowDirection();
PointLight 클래스
특정 위치에서 방사형으로 퍼지는 광원입니다. 횃불, 램프, 마법 효과 등에 적합합니다.

javascript


const torch = new Isometric25D.PointLight({
    x: 100,
    y: 100,
    z: 50,
    radius: 200,        // 조명 범위
    intensity: 0.8,     // 강도
    color: { r: 255, g: 200, b: 100 },  // 따뜻한 주황색
    falloff: 2          // 감쇠 지수 (높을수록 급격히 어두워짐)
});
scene.lightingSystem.addLight(torch);
// 조명 위치 업데이트 (움직이는 광원)
function update(deltaTime) {
    torch.position.x = player.position.x;
    torch.position.y = player.position.y;
    torch.position.z = player.position.z + 30;
}
조명 계산
javascript


// 특정 지점의 조명 색상 계산
const lightColor = lights.calculateLightAt(worldX, worldY, worldZ);
// { r, g, b } 반환
// 조명 맵 크기 설정 (성능 최적화)
lights.lightMapScale = 0.25;  // 1/4 해상도로 조명 맵 생성
lights.setSize(canvasWidth, canvasHeight);
// 블렌드 모드 설정
lights.blendMode = 'multiply';  // 기본값
조명 효과 시각화


주변광만 (intensity: 0.3):
┌────────────────────┐
│ ░░░░░░░░░░░░░░░░░░ │
│ ░░░░░░░░░░░░░░░░░░ │
│ ░░░░░░░░░░░░░░░░░░ │
│ ░░░░░░░░░░░░░░░░░░ │
└────────────────────┘
점 광원 추가 (중앙):
┌────────────────────┐
│ ░░░░░░░░░░░░░░░░░░ │
│ ░░░░░▒▒▓▓▓▓▒▒░░░░░ │
│ ░░░░▒▓██████▓▒░░░░ │
│ ░░░░░▒▒▓▓▓▓▒▒░░░░░ │
└────────────────────┘
방향 광원 추가 (위에서):
┌────────────────────┐
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │
│ ▒▒▒▒▒████████▒▒▒▒▒ │
│ ▒▒▒▒████████████▒▒ │
│ ░░░▒▒████████▒▒░░░ │
└────────────────────┘
파티클 시스템
ParticleEmitter 클래스
다양한 시각 효과를 위한 파티클 시스템입니다. 불꽃, 연기, 폭발, 마법 효과 등을 구현할 수 있습니다.

생성자 옵션
javascript


const emitter = new Isometric25D.ParticleEmitter({
    // 위치
    x: 100,
    y: 100,
    z: 0,
    
    // 파티클 풀
    maxParticles: 500,       // 최대 파티클 수
    emissionRate: 50,        // 초당 발사 수
    
    // 발사 방향
    direction: -Math.PI / 2, // 기본 방향 (위쪽)
    spread: Math.PI / 4,     // 퍼짐 각도
    minSpeed: 50,            // 최소 속도
    maxSpeed: 100,           // 최대 속도
    
    // 수명
    minLife: 0.5,            // 최소 수명 (초)
    maxLife: 2,              // 최대 수명
    
    // 크기
    minSize: 2,              // 시작 최소 크기
    maxSize: 8,              // 시작 최대 크기
    endSize: 0,              // 종료 크기
    
    // 색상
    startColor: { r: 255, g: 200, b: 50 },   // 시작 색상
    endColor: { r: 255, g: 50, b: 0 },       // 종료 색상
    
    // 투명도
    startAlpha: 1,
    endAlpha: 0,
    
    // 물리
    gravity: 0,              // 중력 (양수 = 아래로)
    friction: 0,             // 마찰
    
    // 렌더링
    blendMode: 'source-over', // 'lighter' = 가산 블렌딩
    shape: 'circle',          // 'circle', 'square', 'star'
    
    // 상태
    active: true             // 발사 활성화
});
scene.addParticleEmitter(emitter);
이미터 제어
javascript


// 지속 발사 제어
emitter.start();   // 발사 시작
emitter.stop();    // 발사 중지
// 버스트 발사 (한 번에 여러 개)
emitter.emit(50);  // 50개 즉시 발사
// 모든 파티클 제거
emitter.clear();
// 위치 업데이트
emitter.position.set(newX, newY, newZ);
상태 확인
javascript


// 현재 활성 파티클 수
const activeCount = emitter.getActiveCount();
프리셋 예제
불꽃 효과
javascript


const fireEmitter = new Isometric25D.ParticleEmitter({
    x: 100, y: 100, z: 0,
    maxParticles: 200,
    emissionRate: 40,
    
    direction: -Math.PI / 2,  // 위쪽
    spread: Math.PI / 6,      // 좁은 퍼짐
    minSpeed: 30,
    maxSpeed: 60,
    
    minLife: 0.3,
    maxLife: 0.8,
    
    minSize: 4,
    maxSize: 12,
    endSize: 0,
    
    startColor: { r: 255, g: 200, b: 50 },
    endColor: { r: 255, g: 50, b: 0 },
    
    startAlpha: 1,
    endAlpha: 0,
    
    gravity: -30,  // 위로 올라감
    
    blendMode: 'lighter',
    shape: 'circle'
});
연기 효과
javascript


const smokeEmitter = new Isometric25D.ParticleEmitter({
    x: 100, y: 100, z: 20,
    maxParticles: 100,
    emissionRate: 15,
    
    direction: -Math.PI / 2,
    spread: Math.PI / 8,
    minSpeed: 10,
    maxSpeed: 30,
    
    minLife: 1,
    maxLife: 3,
    
    minSize: 8,
    maxSize: 20,
    endSize: 40,  // 점점 커짐
    
    startColor: { r: 100, g: 100, b: 100 },
    endColor: { r: 50, g: 50, b: 50 },
    
    startAlpha: 0.5,
    endAlpha: 0,
    
    gravity: -10,
    
    blendMode: 'source-over',
    shape: 'circle'
});
폭발 효과
javascript


function createExplosion(x, y, z) {
    const explosion = new Isometric25D.ParticleEmitter({
        x, y, z,
        maxParticles: 100,
        emissionRate: 0,  // 수동 발사
        
        spread: Math.PI * 2,  // 전방향
        minSpeed: 100,
        maxSpeed: 300,
        
        minLife: 0.3,
        maxLife: 0.8,
        
        minSize: 5,
        maxSize: 15,
        endSize: 0,
        
        startColor: { r: 255, g: 255, b: 200 },
        endColor: { r: 255, g: 100, b: 0 },
        
        gravity: 200,  // 아래로 떨어짐
        friction: 0.02,
        
        blendMode: 'lighter',
        shape: 'circle',
        
        active: false
    });
    
    scene.addParticleEmitter(explosion);
    explosion.emit(80);  // 80개 버스트
    
    // 잠시 후 제거
    setTimeout(() => {
        scene.removeParticleEmitter(explosion);
    }, 2000);
}
별똥별/스파크 효과
javascript


const sparkEmitter = new Isometric25D.ParticleEmitter({
    x: 100, y: 100, z: 0,
    maxParticles: 50,
    emissionRate: 20,
    
    direction: Math.PI / 4,  // 대각선 아래
    spread: Math.PI / 8,
    minSpeed: 150,
    maxSpeed: 250,
    
    minLife: 0.2,
    maxLife: 0.5,
    
    minSize: 2,
    maxSize: 4,
    endSize: 1,
    
    startColor: { r: 255, g: 255, b: 255 },
    endColor: { r: 255, g: 200, b: 100 },
    
    gravity: 500,
    
    blendMode: 'lighter',
    shape: 'star'
});
타일맵 시스템
IsometricTilemap 클래스
등각 투영 타일 기반 맵을 관리합니다. 다중 레이어, 타일 정의, 충돌 검사를 지원합니다.

생성자 옵션
javascript


const tilemap = new Isometric25D.IsometricTilemap({
    width: 20,          // 맵 너비 (타일 수)
    height: 20,         // 맵 높이 (타일 수)
    layers: 3,          // 레이어 수
    
    tileset: tilesetImage,  // 타일셋 이미지 (선택)
    tileWidth: 64,          // 타일 너비
    tileHeight: 32,         // 타일 높이
    tileDepth: 16           // 타일 Z축 높이
});
scene.tilemap = tilemap;
타일 정의
javascript


// 타일 종류 정의
tilemap.defineTile(1, {
    tilesetX: 0,       // 타일셋에서의 X 위치
    tilesetY: 0,       // 타일셋에서의 Y 위치
    solid: false,      // 충돌 여부
    height: 1,         // 타일 높이 배율
    color: '#4a9eff'   // 타일셋 없을 때 사용할 색상
});
tilemap.defineTile(2, {
    tilesetX: 1,
    tilesetY: 0,
    solid: false,
    height: 1,
    color: '#2d8a4e'
});
tilemap.defineTile(3, {
    tilesetX: 0,
    tilesetY: 1,
    solid: true,       // 벽/장애물
    height: 2,         // 2배 높이
    color: '#8a4a2d'
});
타일 배치
javascript


// 개별 타일 설정
tilemap.setTile(x, y, layer, tileId);
tilemap.setTile(5, 5, 0, 1);   // 레이어 0, 위치 (5,5)에 타일 1
tilemap.setTile(5, 5, 1, 3);   // 레이어 1, 같은 위치에 타일 3
// 타일 가져오기
const tileId = tilemap.getTile(5, 5, 0);
// 타일 정의 가져오기
const tileDef = tilemap.getTileDefinition(tileId);
// 2D 배열로 레이어 채우기
tilemap.fill(0, [
    [1, 1, 1, 1, 1],
    [1, 2, 2, 2, 1],
    [1, 2, 0, 2, 1],  // 0 = 빈 공간
    [1, 2, 2, 2, 1],
    [1, 1, 1, 1, 1]
]);
바닥 패턴 생성
javascript


// 체커보드 패턴
for (let y = 0; y < 20; y++) {
    for (let x = 0; x < 20; x++) {
        const tileId = (x + y) % 2 === 0 ? 1 : 2;
        tilemap.setTile(x, y, 0, tileId);
    }
}
// 가장자리 벽
for (let i = 0; i < 20; i++) {
    tilemap.setTile(i, 0, 1, 3);      // 상단 벽
    tilemap.setTile(i, 19, 1, 3);     // 하단 벽
    tilemap.setTile(0, i, 1, 3);      // 좌측 벽
    tilemap.setTile(19, i, 1, 3);     // 우측 벽
}
충돌 검사
javascript


// 월드 좌표에서 타일 정보 가져오기
const tileInfo = tilemap.getTileAt(worldX, worldY, worldZ);
// { x: tileX, y: tileY, z: tileZ, tileId: 3 }
// AABB 충돌 검사
const collision = tilemap.checkCollision(
    worldX, worldY, worldZ,  // 중심 좌표
    entityWidth, entityHeight // 크기
);
if (collision.collision) {
    // collision.tile = { x, y, z, tileId, def }
    console.log('충돌한 타일:', collision.tile);
}
레이어 구조


레이어 2 (오버레이, 장식)
│
▼
레이어 1 (오브젝트, 벽)
│
▼
레이어 0 (바닥)
깊이 정렬: 레이어가 높을수록 나중에 렌더링됨
동일 레이어 내에서는 Y 좌표가 클수록 나중에 렌더링됨
입력 시스템
InputManager 클래스
키보드, 마우스, 터치 입력을 통합 관리합니다.

기본 접근
javascript


// 엔진에서 자동 생성됨
const input = engine.input;
키보드 입력
javascript


// 키가 눌려 있는지 (지속)
if (input.isKeyDown('KeyW')) {
    // W키가 눌린 동안
}
if (input.isKeyDown('ArrowUp')) {
    // 위쪽 화살표가 눌린 동안
}
// 키를 막 눌렀는지 (단발)
if (input.isKeyJustPressed('Space')) {
    // 스페이스바를 이번 프레임에 눌렀을 때
    jump();
}
// 키를 막 뗐는지 (단발)
if (input.isKeyJustReleased('KeyE')) {
    // E키를 이번 프레임에 뗐을 때
    interact();
}
주요 키 코드:

키	코드
A-Z	KeyA - KeyZ
0-9	Digit0 - Digit9
화살표	ArrowUp, ArrowDown, ArrowLeft, ArrowRight
기능키	Space, Enter, Escape, Tab, ShiftLeft, ControlLeft
숫자패드	Numpad0 - Numpad9
마우스 입력
javascript


// 마우스 버튼 상태
input.isMouseButtonDown(0);        // 좌클릭
input.isMouseButtonDown(1);        // 중클릭 (휠)
input.isMouseButtonDown(2);        // 우클릭
input.isMouseButtonJustPressed(0); // 좌클릭 막 눌림
input.isMouseButtonJustReleased(0); // 좌클릭 막 뗌
// 마우스 위치 (스크린 좌표)
const mousePos = input.getMousePosition();
console.log(mousePos.x, mousePos.y);
// 마우스 위치 (월드 좌표)
const worldPos = input.getMouseWorldPosition();
console.log(worldPos.x, worldPos.y);
// 마우스 휠
const wheel = input.getMouseWheel();
if (wheel < 0) {
    // 휠 업 (줌 인)
    camera.zoomBy(0.1);
} else if (wheel > 0) {
    // 휠 다운 (줌 아웃)
    camera.zoomBy(-0.1);
}
터치 입력
javascript


// 터치 수
const touchCount = input.getTouchCount();
// 특정 터치 정보
const touch = input.getTouch(0);  // 첫 번째 터치
if (touch) {
    console.log(touch.x, touch.y);          // 현재 위치
    console.log(touch.startX, touch.startY); // 시작 위치
}
입력 처리 예제
javascript


function handleInput(deltaTime) {
    const physics = player.getComponent('physics');
    const sprite = player.getComponent('sprite');
    const speed = 200;
    
    // 이동 입력
    let moveX = 0, moveY = 0;
    
    if (input.isKeyDown('KeyW') || input.isKeyDown('ArrowUp')) {
        moveX -= 1;
        moveY -= 1;
    }
    if (input.isKeyDown('KeyS') || input.isKeyDown('ArrowDown')) {
        moveX += 1;
        moveY += 1;
    }
    if (input.isKeyDown('KeyA') || input.isKeyDown('ArrowLeft')) {
        moveX -= 1;
        moveY += 1;
        sprite.flipX = true;
    }
    if (input.isKeyDown('KeyD') || input.isKeyDown('ArrowRight')) {
        moveX += 1;
        moveY -= 1;
        sprite.flipX = false;
    }
    
    // 대각선 이동 시 속도 정규화
    if (moveX !== 0 && moveY !== 0) {
        const factor = 1 / Math.SQRT2;
        moveX *= factor;
        moveY *= factor;
    }
    
    physics.applyForce(moveX * speed, moveY * speed);
    
    // 점프
    if (input.isKeyJustPressed('Space')) {
        physics.jump(400);
    }
    
    // 공격
    if (input.isMouseButtonJustPressed(0)) {
        const worldPos = input.getMouseWorldPosition();
        attack(worldPos.x, worldPos.y);
    }
}
오디오 시스템
AudioManager 클래스
Web Audio API를 사용한 사운드 재생을 관리합니다.

초기화
사용자 인터랙션 후에 오디오 컨텍스트를 초기화해야 합니다:

javascript


// 첫 클릭 시 초기화
document.addEventListener('click', () => {
    engine.audio.init();
}, { once: true });
// 또는 게임 시작 버튼에서
startButton.addEventListener('click', () => {
    engine.audio.init();
    startGame();
});
사운드 로드
javascript


// 사운드 파일 로드
await engine.audio.loadSound('jump', 'sounds/jump.wav');
await engine.audio.loadSound('explosion', 'sounds/explosion.mp3');
await engine.audio.loadSound('bgm', 'sounds/background.ogg');
// 여러 사운드 로드
const sounds = ['jump', 'shoot', 'hit', 'pickup', 'explosion'];
for (const sound of sounds) {
    await engine.audio.loadSound(sound, `sounds/${sound}.wav`);
}
효과음 재생
javascript


// 기본 재생
engine.audio.playSound('jump');
// 옵션과 함께 재생
const sound = engine.audio.playSound('explosion', {
    volume: 0.8,     // 볼륨 (0~1)
    pitch: 1.2,      // 피치 (1 = 원본, 2 = 옥타브 위)
    loop: false      // 반복 재생
});
// 재생 제어
sound.setVolume(0.5);
sound.stop();
배경 음악
javascript


// 음악 재생
engine.audio.playMusic('bgm');
engine.audio.playMusic('bgm', 2);  // 2초 페이드 인
// 음악 정지
engine.audio.stopMusic();
engine.audio.stopMusic(1);  // 1초 페이드 아웃
볼륨 제어
javascript


// 마스터 볼륨
engine.audio.setMasterVolume(0.8);  // 0~1
// 효과음 볼륨
engine.audio.setSoundVolume(1);
// 음악 볼륨
engine.audio.setMusicVolume(0.5);
트윈 애니메이션
Tween 클래스
속성 값을 시간에 따라 부드럽게 변화시킵니다.

기본 사용
javascript


// 엔진의 트윈 매니저 사용
const tweens = engine.tweens;
// 트윈 생성
tweens.create(
    entity.position,           // 대상 객체
    { x: 100, y: 200 },        // 목표 값들
    1,                         // 지속 시간 (초)
    {
        easing: Utils.easing.easeOutQuad,  // 이징 함수
        delay: 0.5,                        // 시작 지연
        repeat: 0,                         // 반복 횟수 (-1 = 무한)
        yoyo: false,                       // 왕복 여부
        
        onStart: (target) => {
            console.log('트윈 시작');
        },
        onUpdate: (target, progress) => {
            console.log('진행률:', progress);
        },
        onComplete: (target) => {
            console.log('트윈 완료');
        }
    }
);
체인 트윈
javascript


// 순차적 트윈
tweens.create(entity.position, { x: 100 }, 1, {
    onComplete: () => {
        tweens.create(entity.position, { y: 100 }, 1, {
            onComplete: () => {
                tweens.create(entity.position, { x: 0, y: 0 }, 1);
            }
        });
    }
});
반복 및 요요
javascript


// 무한 반복
tweens.create(entity.position, { y: entity.position.y - 10 }, 0.5, {
    repeat: -1,    // 무한 반복
    yoyo: true,    // 왕복
    easing: Utils.easing.easeInOutSine
});
// 호버링 효과
tweens.create(floatingEntity.position, { z: 20 }, 1, {
    repeat: -1,
    yoyo: true,
    easing: Utils.easing.easeInOutQuad
});
트윈 제어
javascript


// 특정 객체의 모든 트윈 제거
tweens.killTweensOf(entity.position);
// 모든 트윈 제거
tweens.clear();
다양한 속성 트윈
javascript


// 위치 트윈
tweens.create(entity.position, { x: 100, y: 200 }, 1);
// 스케일 트윈
tweens.create(entity.scale, { x: 2, y: 2 }, 0.5);
// 알파 트윈 (페이드)
tweens.create(entity, { alpha: 0 }, 1);
// 회전 트윈
tweens.create(entity, { rotation: Math.PI * 2 }, 2);
// 색상 트윈 (객체의 색상 속성)
tweens.create(light.color, { r: 255, g: 0, b: 0 }, 1);
포스트 프로세싱
PostProcessing 클래스
화면 전체에 적용되는 후처리 효과를 제공합니다.

초기화
javascript


const postFx = new Isometric25D.PostProcessing(engine.ctx);
postFx.setSize(engine.width, engine.height);
// 렌더링 후에 적용
engine.onPostRender = (ctx) => {
    postFx.applyVignette(0.5);
    postFx.applyScanlines(0.1);
};
비네트 효과
화면 가장자리를 어둡게 만듭니다.

javascript


postFx.applyVignette(0.5);  // intensity: 0~1


┌────────────────────────┐
│░░░░░░░░░░░░░░░░░░░░░░░░│
│░░░░░▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░│
│░░░▓▓▓▓▓███████▓▓▓░░░░░░│
│░░▓▓▓▓████████████▓▓░░░░│
│░░░▓▓▓▓███████▓▓▓░░░░░░░│
│░░░░░▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░│
│░░░░░░░░░░░░░░░░░░░░░░░░│
└────────────────────────┘
스캔라인 효과
복고풍 CRT 모니터 효과를 줍니다.

javascript


postFx.applyScanlines(
    0.1,   // opacity: 선의 불투명도
    2      // lineHeight: 선 간격
);


┌────────────────────────┐
│████████████████████████│
│░░░░░░░░░░░░░░░░░░░░░░░░│
│████████████████████████│
│░░░░░░░░░░░░░░░░░░░░░░░░│
│████████████████████████│
│░░░░░░░░░░░░░░░░░░░░░░░░│
│████████████████████████│
└────────────────────────┘
색수차(Chromatic Aberration)
색상 채널을 분리하여 렌즈 왜곡 효과를 줍니다.

javascript


postFx.applyChromaticAberration(2);  // offset: 픽셀 오프셋
블룸 효과
밝은 부분에서 빛이 퍼지는 효과를 줍니다.

javascript


postFx.applyBloom(
    200,   // threshold: 밝기 임계값 (0~255)
    0.5,   // intensity: 효과 강도
    10     // blur: 블러 반경
);
픽셀레이션
화면을 픽셀화합니다.

javascript


postFx.applyPixelation(4);  // pixelSize: 픽셀 크기


원본:                     픽셀화(4x):
┌────────────────┐        ┌────────────────┐
│▓▓▓░░░▓▓▓░░░▓▓▓│        │▓▓▓▓░░░░▓▓▓▓░░░░│
│▓▓▓░░░▓▓▓░░░▓▓▓│        │▓▓▓▓░░░░▓▓▓▓░░░░│
│░░░▓▓▓░░░▓▓▓░░░│        │▓▓▓▓░░░░▓▓▓▓░░░░│
│░░░▓▓▓░░░▓▓▓░░░│        │▓▓▓▓░░░░▓▓▓▓░░░░│
│▓▓▓░░░▓▓▓░░░▓▓▓│        │░░░░▓▓▓▓░░░░▓▓▓▓│
│▓▓▓░░░▓▓▓░░░▓▓▓│        │░░░░▓▓▓▓░░░░▓▓▓▓│
└────────────────┘        └────────────────┘
화면 전환 효과
Transition 클래스
씬 전환 시 시각적 효과를 제공합니다.

초기화
javascript


const transition = new Isometric25D.Transition(engine.ctx);
페이드 효과
javascript


// 페이드 인 (어두움 → 밝음)
transition.fadeIn(1, () => {
    console.log('페이드 인 완료');
});
// 페이드 아웃 (밝음 → 어두움)
transition.fadeOut(1, () => {
    engine.switchScene('nextScene');
    transition.fadeIn(1);
});
와이프 효과
javascript


// 방향: 'left', 'right', 'up', 'down'
transition.wipe('left', 1, () => {
    engine.switchScene('nextScene');
});
원형 전환
javascript


// 원형 확장 (작음 → 큼)
transition.circle('in', 1);
// 원형 수축 (큼 → 작음)
transition.circle('out', 1, () => {
    engine.switchScene('nextScene');
});
업데이트 및 렌더링
javascript


// 매 프레임 호출 필요
engine.onPostUpdate = (deltaTime) => {
    transition.update(deltaTime);
};
engine.onPostRender = (ctx) => {
    transition.render();
};
// 완료 여부 확인
if (transition.isComplete()) {
    // 전환 완료
}
씬 전환 예제
javascript


function changeScene(newSceneName) {
    // 페이드 아웃
    transition.fadeOut(0.5, () => {
        // 씬 교체
        engine.switchScene(newSceneName);
        
        // 페이드 인
        transition.fadeIn(0.5);
    });
}
// 사용
changeScene('level2');
경로 탐색
Pathfinder 클래스
A* 알고리즘을 사용한 최단 경로 탐색을 제공합니다.

초기화
javascript


const pathfinder = new Isometric25D.Pathfinder(
    mapWidth,   // 그리드 너비
    mapHeight   // 그리드 높이
);
장애물 설정
javascript


// 개별 장애물 설정
pathfinder.setObstacle(x, y, true);   // 장애물 추가
pathfinder.setObstacle(x, y, false);  // 장애물 제거
// 타일맵에서 장애물 가져오기
pathfinder.setFromTilemap(tilemap, 0);  // 레이어 0 기준
// 대각선 이동 설정
pathfinder.allowDiagonal = true;
pathfinder.diagonalCost = Math.SQRT2;  // 대각선 비용
경로 찾기
javascript


// 경로 계산
const path = pathfinder.findPath(
    startX, startY,
    endX, endY
);
if (path) {
    // path = [{ x, y }, { x, y }, ...]
    console.log('경로 찾음:', path);
} else {
    console.log('경로 없음');
}
경로 스무딩
javascript


// 불필요한 중간 지점 제거
const smoothedPath = pathfinder.smoothPath(path);


원본 경로:          스무딩 후:
┌─────────────┐    ┌─────────────┐
│ S→→→↓      │    │ S─────┐    │
│    ↓■     │    │      ↓■    │
│    ↓      │    │      ↓     │
│    →→→E   │    │      └──E  │
└─────────────┘    └─────────────┘
AI 이동 예제
javascript


class AIController {
    constructor(entity, pathfinder) {
        this.entity = entity;
        this.pathfinder = pathfinder;
        this.path = null;
        this.pathIndex = 0;
        this.speed = 100;
    }
    
    moveTo(targetX, targetY) {
        // 현재 위치에서 목표까지 경로 계산
        const startX = Math.floor(this.entity.position.x);
        const startY = Math.floor(this.entity.position.y);
        
        this.path = this.pathfinder.findPath(
            startX, startY,
            Math.floor(targetX), Math.floor(targetY)
        );
        
        if (this.path) {
            this.path = this.pathfinder.smoothPath(this.path);
            this.pathIndex = 0;
        }
    }
    
    update(deltaTime) {
        if (!this.path || this.pathIndex >= this.path.length) {
            return;
        }
        
        const target = this.path[this.pathIndex];
        const pos = this.entity.position;
        
        // 다음 웨이포인트로 이동
        const dx = target.x + 0.5 - pos.x;
        const dy = target.y + 0.5 - pos.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < 0.1) {
            // 웨이포인트 도달
            this.pathIndex++;
        } else {
            // 이동
            const speed = this.speed * deltaTime;
            pos.x += (dx / dist) * speed;
            pos.y += (dy / dist) * speed;
        }
    }
}
씬 관리
Scene 클래스
게임의 독립적인 화면/레벨을 관리합니다.

생성
javascript


const scene = new Isometric25D.Scene('levelName');
// 씬에 포함된 시스템
scene.camera;          // Camera 인스턴스
scene.projection;      // IsometricProjection 인스턴스
scene.tilemap;         // IsometricTilemap (선택)
scene.lightingSystem;  // LightingSystem 인스턴스
scene.particleEmitters; // 파티클 이미터 배열
// 레이어
scene.layers = {
    background: [],   // 배경 (카메라 영향 없음)
    main: [],         // 메인 (깊이 정렬)
    foreground: [],   // 전경
    ui: []            // UI (카메라 영향 없음)
};
엔티티 관리
javascript


// 엔티티 추가
scene.addEntity(entity);
scene.addEntity(entity, 'background');  // 특정 레이어에 추가
// 엔티티 제거
scene.removeEntity(entity);
// 엔티티 검색
const entity = scene.getEntityById(entityId);
const enemies = scene.getEntitiesByTag('enemy');
const projectiles = scene.getEntitiesByTag('projectile');
파티클 관리
javascript


scene.addParticleEmitter(emitter);
scene.removeParticleEmitter(emitter);
생명주기 콜백
javascript


// 씬 진입 시
scene.onEnter = () => {
    console.log('씬 시작');
    setupLevel();
};
// 씬 종료 시
scene.onExit = () => {
    console.log('씬 종료');
    cleanup();
};
// 매 프레임 업데이트
scene.onUpdate = (deltaTime) => {
    checkGameState();
    handleInput();
};
// 매 프레임 렌더링 후
scene.onRender = (ctx) => {
    drawUI(ctx);
};
씬 제어
javascript


// 일시정지
scene.pause();
scene.resume();
// 정리
scene.clear();  // 모든 엔티티, 파티클, 조명 제거
씬 전환
javascript


// 씬 등록
engine.addScene('menu', menuScene);
engine.addScene('level1', level1Scene);
engine.addScene('level2', level2Scene);
engine.addScene('gameover', gameoverScene);
// 씬 전환
engine.switchScene('level1');
// 전환 효과와 함께
function goToLevel(levelName) {
    transition.fadeOut(0.5, () => {
        engine.switchScene(levelName);
        transition.fadeIn(0.5);
    });
}
성능 최적화 가이드
1. 오브젝트 풀링
빈번하게 생성/삭제되는 객체는 풀링을 사용합니다.

javascript


// 총알 풀
const bulletPool = Utils.createObjectPool(() => {
    const bullet = new Entity();
    bullet.addComponent('sprite', new SpriteComponent({ ... }));
    bullet.addComponent('physics', new PhysicsComponent({ ... }));
    return bullet;
}, 100);
// 총알 발사
function fireBullet(x, y, direction) {
    const bullet = bulletPool.acquire();
    bullet.position.set(x, y, 0);
    bullet.velocity.set(
        Math.cos(direction) * 500,
        Math.sin(direction) * 500,
        0
    );
    bullet.active = true;
    scene.addEntity(bullet);
}
// 총알 제거
function removeBullet(bullet) {
    scene.removeEntity(bullet);
    bulletPool.release(bullet);
}
2. 뷰포트 컬링
화면 밖 객체는 렌더링하지 않습니다.

javascript


// 가시성 체크 (내부적으로 자동 수행)
if (!camera.isVisible(projection, entity.position.x, entity.position.y, entity.position.z, width, height)) {
    return;  // 렌더링 스킵
}
3. 조명 맵 해상도
조명 계산은 비용이 큽니다. 낮은 해상도를 사용합니다.

javascript


scene.lightingSystem.lightMapScale = 0.25;  // 1/4 해상도
4. 파티클 수 제한
javascript


const emitter = new ParticleEmitter({
    maxParticles: 200,  // 적절한 제한
    ...
});
// 디버그에서 모니터링
console.log('Active particles:', emitter.getActiveCount());
5. 타일맵 캐싱
변경되지 않는 타일맵은 캐시합니다.

javascript


// 내부적으로 cacheInvalid 플래그 사용
// 타일 변경 시만 재계산
tilemap.setTile(x, y, z, tileId);  // cacheInvalid = true
6. 불필요한 업데이트 방지
javascript


// 비활성 엔티티는 업데이트하지 않음
entity.active = false;
// 정지한 물체는 물리 계산 생략
if (velocity.lengthSquared() < 0.001) {
    velocity.set(0, 0, 0);
}
7. 이미지 최적화
javascript


// 스프라이트 시트 사용 (개별 이미지보다 효율적)
// 적절한 크기의 이미지 사용
// 2의 거듭제곱 크기 권장 (64, 128, 256, 512...)
성능 모니터링
javascript


const engine = new Isometric25D.Engine({
    showDebug: true  // FPS, 엔티티 수, 파티클 수 표시
});
// 또는 커스텀 표시
engine.onPostRender = (ctx) => {
    ctx.fillStyle = 'white';
    ctx.font = '12px monospace';
    ctx.fillText(`FPS: ${engine.fps}`, 10, 20);
    ctx.fillText(`Entities: ${scene.entities.length}`, 10, 35);
    ctx.fillText(`Delta: ${(engine.deltaTime * 1000).toFixed(1)}ms`, 10, 50);
};
전체 예제
기본 게임 구조
javascript


// ═══════════════════════════════════════════════════════════
// 게임 초기화
// ═══════════════════════════════════════════════════════════
const engine = new Isometric25D.Engine({
    width: 1280,
    height: 720,
    backgroundColor: '#1a1a2e',
    showDebug: true,
    autoResize: true
});
engine.appendTo('#game-container');
// ═══════════════════════════════════════════════════════════
// 이미지 로드
// ═══════════════════════════════════════════════════════════
const images = {};
async function loadImages() {
    const imageList = {
        player: 'assets/player.png',
        enemy: 'assets/enemy.png',
        tileset: 'assets/tileset.png'
    };
    
    for (const [name, src] of Object.entries(imageList)) {
        const img = new Image();
        img.src = src;
        await new Promise(resolve => img.onload = resolve);
        images[name] = img;
    }
}
// ═══════════════════════════════════════════════════════════
// 메인 씬 설정
// ═══════════════════════════════════════════════════════════
function createMainScene() {
    const scene = new Isometric25D.Scene('main');
    
    // ─────────────────────────────────────────────────────
    // 타일맵 설정
    // ─────────────────────────────────────────────────────
    
    const tilemap = new Isometric25D.IsometricTilemap({
        width: 20,
        height: 20,
        layers: 2,
        tileWidth: 64,
        tileHeight: 32
    });
    
    tilemap.defineTile(1, { color: '#4a9eff', solid: false, height: 1 });
    tilemap.defineTile(2, { color: '#2d8a4e', solid: false, height: 1 });
    tilemap.defineTile(3, { color: '#8a4a2d', solid: true, height: 2 });
    
    // 바닥 생성
    for (let y = 0; y < 20; y++) {
        for (let x = 0; x < 20; x++) {
            tilemap.setTile(x, y, 0, (x + y) % 2 === 0 ? 1 : 2);
        }
    }
    
    // 벽 생성
    for (let i = 0; i < 5; i++) {
        tilemap.setTile(5 + i, 5, 1, 3);
        tilemap.setTile(10, 5 + i, 1, 3);
    }
    
    scene.tilemap = tilemap;
    
    // ─────────────────────────────────────────────────────
    // 플레이어 생성
    // ─────────────────────────────────────────────────────
    
    const player = new Isometric25D.Entity({
        x: 3, y: 3, z: 0,
        tags: ['player']
    });
    
    player.addComponent('renderer', new Isometric25D.IsoCubeRenderer({
        width: 24,
        height: 24,
        depth: 40,
        topColor: '#ff6b6b',
        leftColor: '#c94b4b',
        rightColor: '#a03a3a'
    }));
    
    player.addComponent('shadow', new Isometric25D.ShadowComponent({
        radius: 15
    }));
    
    player.addComponent('physics', new Isometric25D.PhysicsComponent({
        mass: 1,
        friction: 0.2,
        bounce: 0.3,
        gravity: 980
    }));
    
    player.addComponent('health', new Isometric25D.HealthBarComponent({
        maxHealth: 100,
        offsetY: -60
    }));
    
    scene.addEntity(player);
    
    // ─────────────────────────────────────────────────────
    // 적 생성
    // ─────────────────────────────────────────────────────
    
    for (let i = 0; i < 5; i++) {
        const enemy = new Isometric25D.Entity({
            x: Utils.randomRange(10, 18),
            y: Utils.randomRange(10, 18),
            z: 0,
            tags: ['enemy']
        });
        
        enemy.addComponent('renderer', new Isometric25D.IsoCubeRenderer({
            width: 20,
            height: 20,
            depth: 30,
            topColor: '#6b6bff',
            leftColor: '#4b4bc9',
            rightColor: '#3a3aa0'
        }));
        
        enemy.addComponent('shadow', new Isometric25D.ShadowComponent({
            radius: 12
        }));
        
        enemy.addComponent('physics', new Isometric25D.PhysicsComponent({
            mass: 1,
            friction: 0.2,
            gravity: 980
        }));
        
        scene.addEntity(enemy);
    }
    
    // ─────────────────────────────────────────────────────
    // 조명 설정
    // ─────────────────────────────────────────────────────
    
    scene.lightingSystem.ambientLight.intensity = 0.3;
    
    const sunLight = new Isometric25D.DirectionalLight({
        intensity: 0.6,
        color: { r: 255, g: 240, b: 200 }
    });
    scene.lightingSystem.addLight(sunLight);
    
    const playerLight = new Isometric25D.PointLight({
        x: 3, y: 3, z: 50,
        radius: 150,
        intensity: 0.5,
        color: { r: 255, g: 200, b: 100 }
    });
    scene.lightingSystem.addLight(playerLight);
    
    // ─────────────────────────────────────────────────────
    // 파티클 효과
    // ─────────────────────────────────────────────────────
    
    const torchEmitter = new Isometric25D.ParticleEmitter({
        x: 15, y: 8, z: 0,
        emissionRate: 20,
        direction: -Math.PI / 2,
        spread: Math.PI / 6,
        minSpeed: 20,
        maxSpeed: 40,
        minLife: 0.3,
        maxLife: 0.8,
        minSize: 3,
        maxSize: 8,
        startColor: { r: 255, g: 200, b: 50 },
        endColor: { r: 255, g: 50, b: 0 },
        gravity: -30,
        blendMode: 'lighter'
    });
    scene.addParticleEmitter(torchEmitter);
    
    // ─────────────────────────────────────────────────────
    // 카메라 설정
    // ─────────────────────────────────────────────────────
    
    scene.camera.follow(player);
    scene.camera.setZoom(1.5);
    
    // ─────────────────────────────────────────────────────
    // 경로 탐색 설정
    // ─────────────────────────────────────────────────────
    
    const pathfinder = new Isometric25D.Pathfinder(20, 20);
    pathfinder.setFromTilemap(tilemap, 1);
    
    // ─────────────────────────────────────────────────────
    // 업데이트 로직
    // ─────────────────────────────────────────────────────
    
    scene.onUpdate = (deltaTime) => {
        const input = engine.input;
        const physics = player.getComponent('physics');
        const speed = 200;
        
        // 이동 입력
        let moveX = 0, moveY = 0;
        
        if (input.isKeyDown('KeyW') || input.isKeyDown('ArrowUp')) {
            moveX -= 1;
            moveY -= 1;
        }
        if (input.isKeyDown('KeyS') || input.isKeyDown('ArrowDown')) {
            moveX += 1;
            moveY += 1;
        }
        if (input.isKeyDown('KeyA') || input.isKeyDown('ArrowLeft')) {
            moveX -= 1;
            moveY += 1;
        }
        if (input.isKeyDown('KeyD') || input.isKeyDown('ArrowRight')) {
            moveX += 1;
            moveY -= 1;
        }
        
        // 대각선 정규화
        if (moveX !== 0 && moveY !== 0) {
            const factor = 1 / Math.SQRT2;
            moveX *= factor;
            moveY *= factor;
        }
        
        physics.applyForce(moveX * speed, moveY * speed);
        
        // 점프
        if (input.isKeyJustPressed('Space')) {
            physics.jump(400);
        }
        
        // 플레이어 조명 업데이트
        playerLight.position.x = player.position.x;
        playerLight.position.y = player.position.y;
        playerLight.position.z = player.position.z + 50;
        
        // 줌 제어
        const wheel = input.getMouseWheel();
        if (wheel !== 0) {
            scene.camera.zoomBy(-wheel * 0.001);
        }
        
        // 적 AI (간단한 추적)
        const enemies = scene.getEntitiesByTag('enemy');
        for (const enemy of enemies) {
            const dx = player.position.x - enemy.position.x;
            const dy = player.position.y - enemy.position.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist > 1) {
                const enemyPhysics = enemy.getComponent('physics');
                const enemySpeed = 50;
                enemyPhysics.applyForce(
                    (dx / dist) * enemySpeed,
                    (dy / dist) * enemySpeed
                );
            }
        }
    };
    
    return scene;
}
// ═══════════════════════════════════════════════════════════
// 게임 시작
// ═══════════════════════════════════════════════════════════
async function startGame() {
    await loadImages();
    
    const mainScene = createMainScene();
    engine.addScene('main', mainScene);
    engine.switchScene('main');
    
    engine.start();
}
// 오디오 초기화
document.addEventListener('click', () => {
    engine.audio.init();
}, { once: true });
// 게임 시작
startGame();
API 레퍼런스
클래스 목록
카테고리	클래스	설명
코어	Engine	게임 엔진 메인 클래스
Scene	씬/레벨 관리
Entity	게임 객체 기본 단위
수학	Vector2	2D 벡터
Vector3	3D 벡터
Utils	유틸리티 함수 모음
투영	IsometricProjection	등각 투영 변환
Camera	카메라 시스템
컴포넌트	SpriteComponent	스프라이트 렌더링
AnimationComponent	애니메이션 제어
PhysicsComponent	물리 시뮬레이션
IsoCubeRenderer	등각 큐브 렌더링
BillboardSprite	빌보드 스프라이트
ShadowComponent	그림자 렌더링
HealthBarComponent	체력바 UI
조명	LightingSystem	조명 관리자
AmbientLight	주변광
DirectionalLight	방향 광원
PointLight	점 광원
파티클	Particle	단일 파티클
ParticleEmitter	파티클 이미터
타일맵	IsometricTilemap	등각 타일맵
입력	InputManager	입력 관리자
오디오	AudioManager	오디오 관리자
애니메이션	Tween	트윈 애니메이션
TweenManager	트윈 관리자
효과	PostProcessing	포스트 프로세싱
Transition	화면 전환
경로	Pathfinder	A* 경로 탐색
전역 접근
javascript


// 브라우저 환경
const {
    Engine,
    Scene,
    Entity,
    Vector2,
    Vector3,
    Utils,
    IsometricProjection,
    Camera,
    SpriteComponent,
    AnimationComponent,
    PhysicsComponent,
    IsoCubeRenderer,
    BillboardSprite,
    ShadowComponent,
    HealthBarComponent,
    LightingSystem,
    AmbientLight,
    DirectionalLight,
    PointLight,
    Particle,
    ParticleEmitter,
    IsometricTilemap,
    InputManager,
    AudioManager,
    Tween,
    TweenManager,
    PostProcessing,
    Transition,
    Pathfinder
} = Isometric25D;
// 버전 확인
console.log(Isometric25D.VERSION);  // '1.0.0'
마치며
Isometric 2.5D Canvas Engine은 순수 Canvas API만으로 풍부한 2.5D 게임을 개발할 수 있는 완전한 솔루션을 제공합니다.

주요 장점
제로 의존성: 외부 라이브러리 없이 순수 JavaScript로 구현
가벼움: 단일 파일로 모든 기능 제공
유연함: 컴포넌트 기반 아키텍처로 확장 용이
완전함: 렌더링, 물리, 조명, 파티클, AI까지 통합
활용 예시
RPG 게임
전략 시뮬레이션
타워 디펜스
시티 빌더
농장 경영 게임
추가 리소스

developer.mozilla.org

developer.mozilla.org

en.wikipedia.org


