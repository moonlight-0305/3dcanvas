/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * ISOMETRIC 2.5D CANVAS ENGINE v1.0
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * 순수 2D Canvas API 기반 2.5D 그래픽 엔진
 * - 등각 투영 (Isometric Projection)
 * - 깊이 정렬 (Z-Sorting)
 * - 동적 조명 및 그림자
 * - 파티클 시스템
 * - 스프라이트 애니메이션
 * - 카메라 시스템
 * - 물리 시뮬레이션
 * - 60FPS 타겟 최적화
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 */

(function(global) {
    'use strict';

    // ═══════════════════════════════════════════════════════════════════════════
    // 유틸리티 함수들
    // ═══════════════════════════════════════════════════════════════════════════

    const Utils = {
        /**
         * 선형 보간
         */
        lerp(a, b, t) {
            return a + (b - a) * t;
        },

        /**
         * 값을 범위 내로 제한
         */
        clamp(value, min, max) {
            return Math.max(min, Math.min(max, value));
        },

        /**
         * 두 점 사이의 거리
         */
        distance(x1, y1, x2, y2) {
            const dx = x2 - x1;
            const dy = y2 - y1;
            return Math.sqrt(dx * dx + dy * dy);
        },

        /**
         * 3D 거리 계산
         */
        distance3D(x1, y1, z1, x2, y2, z2) {
            const dx = x2 - x1;
            const dy = y2 - y1;
            const dz = z2 - z1;
            return Math.sqrt(dx * dx + dy * dy + dz * dz);
        },

        /**
         * 각도를 라디안으로 변환
         */
        degToRad(degrees) {
            return degrees * Math.PI / 180;
        },

        /**
         * 라디안을 각도로 변환
         */
        radToDeg(radians) {
            return radians * 180 / Math.PI;
        },

        /**
         * 범위 내 랜덤 값
         */
        randomRange(min, max) {
            return Math.random() * (max - min) + min;
        },

        /**
         * 범위 내 랜덤 정수
         */
        randomInt(min, max) {
            return Math.floor(Math.random() * (max - min + 1)) + min;
        },

        /**
         * 배열에서 랜덤 요소 선택
         */
        randomChoice(array) {
            return array[Math.floor(Math.random() * array.length)];
        },

        /**
         * 이징 함수들
         */
        easing: {
            linear(t) { return t; },
            easeInQuad(t) { return t * t; },
            easeOutQuad(t) { return t * (2 - t); },
            easeInOutQuad(t) { return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t; },
            easeInCubic(t) { return t * t * t; },
            easeOutCubic(t) { return (--t) * t * t + 1; },
            easeInOutCubic(t) { return t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1; },
            easeInElastic(t) {
                if (t === 0 || t === 1) return t;
                return -Math.pow(2, 10 * (t - 1)) * Math.sin((t - 1.1) * 5 * Math.PI);
            },
            easeOutElastic(t) {
                if (t === 0 || t === 1) return t;
                return Math.pow(2, -10 * t) * Math.sin((t - 0.1) * 5 * Math.PI) + 1;
            },
            easeOutBounce(t) {
                if (t < 1 / 2.75) {
                    return 7.5625 * t * t;
                } else if (t < 2 / 2.75) {
                    return 7.5625 * (t -= 1.5 / 2.75) * t + 0.75;
                } else if (t < 2.5 / 2.75) {
                    return 7.5625 * (t -= 2.25 / 2.75) * t + 0.9375;
                } else {
                    return 7.5625 * (t -= 2.625 / 2.75) * t + 0.984375;
                }
            }
        },

        /**
         * 색상 유틸리티
         */
        color: {
            /**
             * RGB를 16진수로 변환
             */
            rgbToHex(r, g, b) {
                return '#' + [r, g, b].map(x => {
                    const hex = Math.round(Utils.clamp(x, 0, 255)).toString(16);
                    return hex.length === 1 ? '0' + hex : hex;
                }).join('');
            },

            /**
             * 16진수를 RGB로 변환
             */
            hexToRgb(hex) {
                const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
                return result ? {
                    r: parseInt(result[1], 16),
                    g: parseInt(result[2], 16),
                    b: parseInt(result[3], 16)
                } : null;
            },

            /**
             * HSL을 RGB로 변환
             */
            hslToRgb(h, s, l) {
                let r, g, b;
                if (s === 0) {
                    r = g = b = l;
                } else {
                    const hue2rgb = (p, q, t) => {
                        if (t < 0) t += 1;
                        if (t > 1) t -= 1;
                        if (t < 1/6) return p + (q - p) * 6 * t;
                        if (t < 1/2) return q;
                        if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
                        return p;
                    };
                    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
                    const p = 2 * l - q;
                    r = hue2rgb(p, q, h + 1/3);
                    g = hue2rgb(p, q, h);
                    b = hue2rgb(p, q, h - 1/3);
                }
                return {
                    r: Math.round(r * 255),
                    g: Math.round(g * 255),
                    b: Math.round(b * 255)
                };
            },

            /**
             * 두 색상 사이를 보간
             */
            lerpColor(color1, color2, t) {
                const c1 = typeof color1 === 'string' ? this.hexToRgb(color1) : color1;
                const c2 = typeof color2 === 'string' ? this.hexToRgb(color2) : color2;
                return {
                    r: Math.round(Utils.lerp(c1.r, c2.r, t)),
                    g: Math.round(Utils.lerp(c1.g, c2.g, t)),
                    b: Math.round(Utils.lerp(c1.b, c2.b, t))
                };
            },

            /**
             * RGBA 문자열 생성
             */
            rgba(r, g, b, a = 1) {
                return `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${a})`;
            }
        },

        /**
         * 객체 풀링 시스템
         */
        createObjectPool(factory, initialSize = 100) {
            const pool = [];
            const active = new Set();

            for (let i = 0; i < initialSize; i++) {
                pool.push(factory());
            }

            return {
                acquire() {
                    let obj = pool.pop();
                    if (!obj) {
                        obj = factory();
                    }
                    active.add(obj);
                    return obj;
                },
                release(obj) {
                    if (active.has(obj)) {
                        active.delete(obj);
                        if (obj.reset) obj.reset();
                        pool.push(obj);
                    }
                },
                releaseAll() {
                    active.forEach(obj => {
                        if (obj.reset) obj.reset();
                        pool.push(obj);
                    });
                    active.clear();
                },
                getActiveCount() {
                    return active.size;
                },
                getPoolSize() {
                    return pool.length;
                }
            };
        }
    };

    // ═══════════════════════════════════════════════════════════════════════════
    // 벡터 클래스들
    // ═══════════════════════════════════════════════════════════════════════════

    /**
     * 2D 벡터
     */
    class Vector2 {
        constructor(x = 0, y = 0) {
            this.x = x;
            this.y = y;
        }

        set(x, y) {
            this.x = x;
            this.y = y;
            return this;
        }

        copy(v) {
            this.x = v.x;
            this.y = v.y;
            return this;
        }

        clone() {
            return new Vector2(this.x, this.y);
        }

        add(v) {
            this.x += v.x;
            this.y += v.y;
            return this;
        }

        sub(v) {
            this.x -= v.x;
            this.y -= v.y;
            return this;
        }

        multiply(scalar) {
            this.x *= scalar;
            this.y *= scalar;
            return this;
        }

        divide(scalar) {
            if (scalar !== 0) {
                this.x /= scalar;
                this.y /= scalar;
            }
            return this;
        }

        dot(v) {
            return this.x * v.x + this.y * v.y;
        }

        cross(v) {
            return this.x * v.y - this.y * v.x;
        }

        length() {
            return Math.sqrt(this.x * this.x + this.y * this.y);
        }

        lengthSquared() {
            return this.x * this.x + this.y * this.y;
        }

        normalize() {
            const len = this.length();
            if (len > 0) {
                this.x /= len;
                this.y /= len;
            }
            return this;
        }

        angle() {
            return Math.atan2(this.y, this.x);
        }

        rotate(angle) {
            const cos = Math.cos(angle);
            const sin = Math.sin(angle);
            const x = this.x * cos - this.y * sin;
            const y = this.x * sin + this.y * cos;
            this.x = x;
            this.y = y;
            return this;
        }

        lerp(v, t) {
            this.x = Utils.lerp(this.x, v.x, t);
            this.y = Utils.lerp(this.y, v.y, t);
            return this;
        }

        distanceTo(v) {
            return Utils.distance(this.x, this.y, v.x, v.y);
        }

        reset() {
            this.x = 0;
            this.y = 0;
            return this;
        }

        static add(v1, v2) {
            return new Vector2(v1.x + v2.x, v1.y + v2.y);
        }

        static sub(v1, v2) {
            return new Vector2(v1.x - v2.x, v1.y - v2.y);
        }

        static multiply(v, scalar) {
            return new Vector2(v.x * scalar, v.y * scalar);
        }

        static fromAngle(angle, length = 1) {
            return new Vector2(Math.cos(angle) * length, Math.sin(angle) * length);
        }
    }

    /**
     * 3D 벡터
     */
    class Vector3 {
        constructor(x = 0, y = 0, z = 0) {
            this.x = x;
            this.y = y;
            this.z = z;
        }

        set(x, y, z) {
            this.x = x;
            this.y = y;
            this.z = z;
            return this;
        }

        copy(v) {
            this.x = v.x;
            this.y = v.y;
            this.z = v.z;
            return this;
        }

        clone() {
            return new Vector3(this.x, this.y, this.z);
        }

        add(v) {
            this.x += v.x;
            this.y += v.y;
            this.z += v.z;
            return this;
        }

        sub(v) {
            this.x -= v.x;
            this.y -= v.y;
            this.z -= v.z;
            return this;
        }

        multiply(scalar) {
            this.x *= scalar;
            this.y *= scalar;
            this.z *= scalar;
            return this;
        }

        divide(scalar) {
            if (scalar !== 0) {
                this.x /= scalar;
                this.y /= scalar;
                this.z /= scalar;
            }
            return this;
        }

        dot(v) {
            return this.x * v.x + this.y * v.y + this.z * v.z;
        }

        cross(v) {
            return new Vector3(
                this.y * v.z - this.z * v.y,
                this.z * v.x - this.x * v.z,
                this.x * v.y - this.y * v.x
            );
        }

        length() {
            return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
        }

        lengthSquared() {
            return this.x * this.x + this.y * this.y + this.z * this.z;
        }

        normalize() {
            const len = this.length();
            if (len > 0) {
                this.x /= len;
                this.y /= len;
                this.z /= len;
            }
            return this;
        }

        lerp(v, t) {
            this.x = Utils.lerp(this.x, v.x, t);
            this.y = Utils.lerp(this.y, v.y, t);
            this.z = Utils.lerp(this.z, v.z, t);
            return this;
        }

        distanceTo(v) {
            return Utils.distance3D(this.x, this.y, this.z, v.x, v.y, v.z);
        }

        reset() {
            this.x = 0;
            this.y = 0;
            this.z = 0;
            return this;
        }

        static add(v1, v2) {
            return new Vector3(v1.x + v2.x, v1.y + v2.y, v1.z + v2.z);
        }

        static sub(v1, v2) {
            return new Vector3(v1.x - v2.x, v1.y - v2.y, v1.z - v2.z);
        }

        static multiply(v, scalar) {
            return new Vector3(v.x * scalar, v.y * scalar, v.z * scalar);
        }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // 등각 투영 시스템
    // ═══════════════════════════════════════════════════════════════════════════

    /**
     * 등각 투영 변환기
     */
    class IsometricProjection {
        constructor(options = {}) {
            // 등각 투영 각도 (기본값: 30도)
            this.angle = options.angle || 30;
            
            // 타일 크기
            this.tileWidth = options.tileWidth || 64;
            this.tileHeight = options.tileHeight || 32;
            
            // 높이 스케일 (Z축)
            this.heightScale = options.heightScale || 0.5;
            
            // 변환 행렬 사전 계산
            this._updateMatrix();
        }

        _updateMatrix() {
            const angleRad = Utils.degToRad(this.angle);
            this.cosAngle = Math.cos(angleRad);
            this.sinAngle = Math.sin(angleRad);
            
            // 등각 투영 행렬 요소
            this.matrixA = this.tileWidth / 2;
            this.matrixB = this.tileWidth / 2;
            this.matrixC = -this.tileHeight / 2;
            this.matrixD = this.tileHeight / 2;
        }

        /**
         * 3D 월드 좌표를 2D 스크린 좌표로 변환
         */
        worldToScreen(worldX, worldY, worldZ = 0) {
            // 등각 투영 공식
            const screenX = (worldX - worldY) * this.matrixA;
            const screenY = (worldX + worldY) * this.matrixD - worldZ * this.tileHeight * this.heightScale;
            
            return new Vector2(screenX, screenY);
        }

        /**
         * 2D 스크린 좌표를 3D 월드 좌표로 변환 (Z=0 평면)
         */
        screenToWorld(screenX, screenY, worldZ = 0) {
            // 역변환 공식
            const adjustedY = screenY + worldZ * this.tileHeight * this.heightScale;
            
            const worldX = (screenX / this.matrixA + adjustedY / this.matrixD) / 2;
            const worldY = (adjustedY / this.matrixD - screenX / this.matrixA) / 2;
            
            return new Vector3(worldX, worldY, worldZ);
        }

        /**
         * 타일 그리드 좌표를 스크린 좌표로 변환
         */
        tileToScreen(tileX, tileY, tileZ = 0) {
            return this.worldToScreen(tileX, tileY, tileZ);
        }

        /**
         * 스크린 좌표를 타일 그리드 좌표로 변환
         */
        screenToTile(screenX, screenY, tileZ = 0) {
            const world = this.screenToWorld(screenX, screenY, tileZ);
            return {
                x: Math.floor(world.x),
                y: Math.floor(world.y),
                z: tileZ
            };
        }

        /**
         * 깊이 정렬을 위한 Z-인덱스 계산
         */
        calculateDepth(worldX, worldY, worldZ) {
            // 깊이는 카메라로부터의 거리 기반
            return worldX + worldY + worldZ * 0.001;
        }

        /**
         * 설정 업데이트
         */
        setTileSize(width, height) {
            this.tileWidth = width;
            this.tileHeight = height;
            this._updateMatrix();
        }

        setAngle(angle) {
            this.angle = angle;
            this._updateMatrix();
        }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // 카메라 시스템
    // ═══════════════════════════════════════════════════════════════════════════

    /**
     * 2.5D 카메라
     */
    class Camera {
        constructor(options = {}) {
            // 카메라 위치 (월드 좌표)
            this.position = new Vector3(
                options.x || 0,
                options.y || 0,
                options.z || 0
            );
            
            // 뷰포트 크기
            this.viewportWidth = options.viewportWidth || 800;
            this.viewportHeight = options.viewportHeight || 600;
            
            // 줌 레벨
            this.zoom = options.zoom || 1;
            this.minZoom = options.minZoom || 0.25;
            this.maxZoom = options.maxZoom || 4;
            
            // 부드러운 이동을 위한 목표 위치
            this.targetPosition = this.position.clone();
            this.targetZoom = this.zoom;
            
            // 이동 부드러움 (0-1)
            this.smoothness = options.smoothness || 0.1;
            
            // 흔들림 효과
            this.shakeIntensity = 0;
            this.shakeDuration = 0;
            this.shakeOffset = new Vector2();
            
            // 경계 제한
            this.bounds = options.bounds || null;
            
            // 팔로우 대상
            this.followTarget = null;
            this.followOffset = new Vector3();
            this.followDeadzone = options.followDeadzone || { x: 50, y: 50 };
        }

        /**
         * 카메라 업데이트
         */
        update(deltaTime) {
            // 팔로우 대상이 있으면 추적
            if (this.followTarget) {
                this._updateFollow();
            }
            
            // 부드러운 이동
            this.position.lerp(this.targetPosition, this.smoothness);
            this.zoom = Utils.lerp(this.zoom, this.targetZoom, this.smoothness);
            
            // 경계 제한 적용
            if (this.bounds) {
                this._applyBounds();
            }
            
            // 흔들림 효과 처리
            this._updateShake(deltaTime);
        }

        _updateFollow() {
            const targetPos = this.followTarget.position || this.followTarget;
            const targetX = targetPos.x + this.followOffset.x;
            const targetY = targetPos.y + this.followOffset.y;
            const targetZ = (targetPos.z || 0) + this.followOffset.z;
            
            // 데드존 체크
            const dx = targetX - this.targetPosition.x;
            const dy = targetY - this.targetPosition.y;
            
            if (Math.abs(dx) > this.followDeadzone.x) {
                this.targetPosition.x = targetX - Math.sign(dx) * this.followDeadzone.x;
            }
            if (Math.abs(dy) > this.followDeadzone.y) {
                this.targetPosition.y = targetY - Math.sign(dy) * this.followDeadzone.y;
            }
            this.targetPosition.z = targetZ;
        }

        _applyBounds() {
            const halfWidth = (this.viewportWidth / 2) / this.zoom;
            const halfHeight = (this.viewportHeight / 2) / this.zoom;
            
            this.targetPosition.x = Utils.clamp(
                this.targetPosition.x,
                this.bounds.minX + halfWidth,
                this.bounds.maxX - halfWidth
            );
            this.targetPosition.y = Utils.clamp(
                this.targetPosition.y,
                this.bounds.minY + halfHeight,
                this.bounds.maxY - halfHeight
            );
        }

        _updateShake(deltaTime) {
            if (this.shakeDuration > 0) {
                this.shakeDuration -= deltaTime;
                
                const intensity = this.shakeIntensity * (this.shakeDuration > 0 ? 1 : 0);
                this.shakeOffset.set(
                    Utils.randomRange(-intensity, intensity),
                    Utils.randomRange(-intensity, intensity)
                );
            } else {
                this.shakeOffset.set(0, 0);
            }
        }

        /**
         * 카메라 흔들기
         */
        shake(intensity, duration) {
            this.shakeIntensity = intensity;
            this.shakeDuration = duration;
        }

        /**
         * 대상 팔로우 설정
         */
        follow(target, offset = null) {
            this.followTarget = target;
            if (offset) {
                this.followOffset.copy(offset);
            }
        }

        /**
         * 팔로우 중지
         */
        unfollow() {
            this.followTarget = null;
        }

        /**
         * 특정 위치로 이동
         */
        moveTo(x, y, z = 0) {
            this.targetPosition.set(x, y, z);
        }

        /**
         * 즉시 이동
         */
        setPosition(x, y, z = 0) {
            this.position.set(x, y, z);
            this.targetPosition.set(x, y, z);
        }

        /**
         * 줌 설정
         */
        setZoom(zoom, immediate = false) {
            this.targetZoom = Utils.clamp(zoom, this.minZoom, this.maxZoom);
            if (immediate) {
                this.zoom = this.targetZoom;
            }
        }

        /**
         * 줌 인/아웃
         */
        zoomBy(delta) {
            this.setZoom(this.targetZoom + delta);
        }

        /**
         * 월드 좌표를 스크린 좌표로 변환
         */
        worldToScreen(projection, worldX, worldY, worldZ = 0) {
            // 등각 투영 적용
            const projected = projection.worldToScreen(worldX, worldY, worldZ);
            
            // 카메라 위치 적용
            const cameraScreen = projection.worldToScreen(
                this.position.x,
                this.position.y,
                this.position.z
            );
            
            // 줌 및 오프셋 적용
            const screenX = (projected.x - cameraScreen.x) * this.zoom + this.viewportWidth / 2 + this.shakeOffset.x;
            const screenY = (projected.y - cameraScreen.y) * this.zoom + this.viewportHeight / 2 + this.shakeOffset.y;
            
            return new Vector2(screenX, screenY);
        }

        /**
         * 스크린 좌표를 월드 좌표로 변환
         */
        screenToWorld(projection, screenX, screenY, worldZ = 0) {
            // 카메라 오프셋 제거
            const adjustedX = (screenX - this.viewportWidth / 2 - this.shakeOffset.x) / this.zoom;
            const adjustedY = (screenY - this.viewportHeight / 2 - this.shakeOffset.y) / this.zoom;
            
            // 카메라 위치의 스크린 좌표
            const cameraScreen = projection.worldToScreen(
                this.position.x,
                this.position.y,
                this.position.z
            );
            
            // 역투영
            return projection.screenToWorld(
                adjustedX + cameraScreen.x,
                adjustedY + cameraScreen.y,
                worldZ
            );
        }

        /**
         * 뷰포트 크기 설정
         */
        setViewport(width, height) {
            this.viewportWidth = width;
            this.viewportHeight = height;
        }

        /**
         * 특정 영역이 화면에 보이는지 확인
         */
        isVisible(projection, worldX, worldY, worldZ, width, height) {
            const screen = this.worldToScreen(projection, worldX, worldY, worldZ);
            const margin = Math.max(width, height) * this.zoom;
            
            return screen.x + margin > 0 &&
                   screen.x - margin < this.viewportWidth &&
                   screen.y + margin > 0 &&
                   screen.y - margin < this.viewportHeight;
        }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // 엔티티 시스템
    // ═══════════════════════════════════════════════════════════════════════════

    /**
     * 기본 엔티티
     */
    class Entity {
        constructor(options = {}) {
            this.id = Entity._nextId++;
            
            // 3D 위치
            this.position = new Vector3(
                options.x || 0,
                options.y || 0,
                options.z || 0
            );
            
            // 속도
            this.velocity = new Vector3();
            
            // 가속도
            this.acceleration = new Vector3();
            
            // 크기
            this.width = options.width || 32;
            this.height = options.height || 32;
            this.depth = options.depth || 32;
            
            // 회전 (라디안)
            this.rotation = options.rotation || 0;
            
            // 스케일
            this.scale = new Vector2(
                options.scaleX || 1,
                options.scaleY || 1
            );
            
            // 투명도
            this.alpha = options.alpha !== undefined ? options.alpha : 1;
            
            // 가시성
            this.visible = options.visible !== undefined ? options.visible : true;
            
            // 활성 상태
            this.active = true;
            
            // 렌더링 순서를 위한 깊이
            this.zIndex = options.zIndex || 0;
            
            // 컴포넌트들
            this.components = new Map();
            
            // 태그
            this.tags = new Set(options.tags || []);
            
            // 참조할 씬
            this.scene = null;
        }

        /**
         * 컴포넌트 추가
         */
        addComponent(name, component) {
            component.entity = this;
            this.components.set(name, component);
            if (component.init) {
                component.init();
            }
            return this;
        }

        /**
         * 컴포넌트 가져오기
         */
        getComponent(name) {
            return this.components.get(name);
        }

        /**
         * 컴포넌트 제거
         */
        removeComponent(name) {
            const component = this.components.get(name);
            if (component) {
                if (component.destroy) {
                    component.destroy();
                }
                this.components.delete(name);
            }
            return this;
        }

        /**
         * 태그 확인
         */
        hasTag(tag) {
            return this.tags.has(tag);
        }

        /**
         * 태그 추가
         */
        addTag(tag) {
            this.tags.add(tag);
            return this;
        }

        /**
         * 태그 제거
         */
        removeTag(tag) {
            this.tags.delete(tag);
            return this;
        }

        /**
         * 업데이트
         */
        update(deltaTime) {
            if (!this.active) return;
            
            // 물리 업데이트
            this.velocity.add(Vector3.multiply(this.acceleration, deltaTime));
            this.position.add(Vector3.multiply(this.velocity, deltaTime));
            
            // 컴포넌트 업데이트
            this.components.forEach(component => {
                if (component.update) {
                    component.update(deltaTime);
                }
            });
        }

        /**
         * 렌더링
         */
        render(ctx, camera, projection) {
            if (!this.visible) return;
            
            // 컴포넌트 렌더링
            this.components.forEach(component => {
                if (component.render) {
                    component.render(ctx, camera, projection);
                }
            });
        }

        /**
         * 깊이 값 계산
         */
        getDepth(projection) {
            return projection.calculateDepth(
                this.position.x,
                this.position.y,
                this.position.z
            ) + this.zIndex * 0.0001;
        }

        /**
         * 스크린 좌표 가져오기
         */
        getScreenPosition(camera, projection) {
            return camera.worldToScreen(
                projection,
                this.position.x,
                this.position.y,
                this.position.z
            );
        }

        /**
         * 파괴
         */
        destroy() {
            this.components.forEach(component => {
                if (component.destroy) {
                    component.destroy();
                }
            });
            this.components.clear();
            this.active = false;
            
            if (this.scene) {
                this.scene.removeEntity(this);
            }
        }

        /**
         * 리셋
         */
        reset() {
            this.position.reset();
            this.velocity.reset();
            this.acceleration.reset();
            this.rotation = 0;
            this.scale.set(1, 1);
            this.alpha = 1;
            this.visible = true;
            this.active = true;
        }
    }
    Entity._nextId = 0;

    // ═══════════════════════════════════════════════════════════════════════════
    // 컴포넌트들
    // ═══════════════════════════════════════════════════════════════════════════

    /**
     * 스프라이트 컴포넌트
     */
    class SpriteComponent {
        constructor(options = {}) {
            this.entity = null;
            
            // 이미지 소스
            this.image = options.image || null;
            
            // 스프라이트 시트 정보
            this.frameWidth = options.frameWidth || 32;
            this.frameHeight = options.frameHeight || 32;
            this.currentFrame = options.currentFrame || 0;
            
            // 피벗 포인트 (0-1)
            this.pivotX = options.pivotX !== undefined ? options.pivotX : 0.5;
            this.pivotY = options.pivotY !== undefined ? options.pivotY : 1;
            
            // 색상 틴트
            this.tint = options.tint || null;
            
            // 플립
            this.flipX = options.flipX || false;
            this.flipY = options.flipY || false;
            
            // 그림자
            this.castShadow = options.castShadow !== undefined ? options.castShadow : true;
            this.shadowColor = options.shadowColor || 'rgba(0, 0, 0, 0.3)';
            this.shadowBlur = options.shadowBlur || 0;
            this.shadowOffsetY = options.shadowOffsetY || 0;
        }

        render(ctx, camera, projection) {
            const entity = this.entity;
            if (!this.image || !this.image.complete) return;
            
            const screenPos = entity.getScreenPosition(camera, projection);
            
            ctx.save();
            
            // 위치 및 변환 적용
            ctx.translate(screenPos.x, screenPos.y);
            ctx.rotate(entity.rotation);
            ctx.scale(
                entity.scale.x * (this.flipX ? -1 : 1) * camera.zoom,
                entity.scale.y * (this.flipY ? -1 : 1) * camera.zoom
            );
            
            // 투명도
            ctx.globalAlpha = entity.alpha;
            
            // 그림자 그리기
            if (this.castShadow && entity.position.z > 0) {
                this._renderShadow(ctx, camera, projection);
            }
            
            // 스프라이트 그리기
            const frameX = (this.currentFrame % (this.image.width / this.frameWidth)) * this.frameWidth;
            const frameY = Math.floor(this.currentFrame / (this.image.width / this.frameWidth)) * this.frameHeight;
            
            const drawX = -this.frameWidth * this.pivotX;
            const drawY = -this.frameHeight * this.pivotY;
            
            // 색상 틴트 적용
            if (this.tint) {
                ctx.filter = `sepia(1) saturate(0) brightness(0.5) hue-rotate(0deg)`;
                // 실제 틴트는 더 복잡한 캔버스 조작이 필요
            }
            
            ctx.drawImage(
                this.image,
                frameX, frameY,
                this.frameWidth, this.frameHeight,
                drawX, drawY,
                this.frameWidth, this.frameHeight
            );
            
            ctx.restore();
        }

        _renderShadow(ctx, camera, projection) {
            const entity = this.entity;
            
            // 그림자 위치 계산 (Z=0 평면에 투영)
            const shadowOffset = entity.position.z * this.shadowOffsetY;
            
            ctx.save();
            
            // 그림자 스케일 (높이에 따라 작아짐)
            const shadowScale = 1 - (entity.position.z / 500);
            
            ctx.translate(0, shadowOffset);
            ctx.scale(shadowScale, shadowScale * 0.5);
            ctx.globalAlpha = entity.alpha * 0.3 * shadowScale;
            ctx.fillStyle = this.shadowColor;
            
            // 타원형 그림자
            ctx.beginPath();
            ctx.ellipse(
                0,
                0,
                this.frameWidth * 0.4,
                this.frameHeight * 0.2,
                0, 0, Math.PI * 2
            );
            ctx.fill();
            
            ctx.restore();
        }

        /**
         * 프레임 설정
         */
        setFrame(frame) {
            this.currentFrame = frame;
        }

        /**
         * 이미지 설정
         */
        setImage(image) {
            this.image = image;
        }
    }

    /**
     * 애니메이션 컴포넌트
     */
    class AnimationComponent {
        constructor(options = {}) {
            this.entity = null;
            this.spriteComponent = null;
            
            // 애니메이션 정의
            this.animations = new Map();
            
            // 현재 애니메이션
            this.currentAnimation = null;
            this.currentAnimationName = '';
            
            // 재생 상태
            this.isPlaying = false;
            this.loop = true;
            this.speed = options.speed || 1;
            
            // 타이밍
            this.frameTime = 0;
            this.frameIndex = 0;
            
            // 콜백
            this.onComplete = null;
            this.onFrameChange = null;
        }

        init() {
            this.spriteComponent = this.entity.getComponent('sprite');
        }

        /**
         * 애니메이션 추가
         */
        addAnimation(name, config) {
            this.animations.set(name, {
                frames: config.frames || [0],
                frameRate: config.frameRate || 10,
                loop: config.loop !== undefined ? config.loop : true,
                pingPong: config.pingPong || false
            });
            return this;
        }

        /**
         * 애니메이션 재생
         */
        play(name, forceRestart = false) {
            if (this.currentAnimationName === name && !forceRestart && this.isPlaying) {
                return this;
            }
            
            const animation = this.animations.get(name);
            if (!animation) {
                console.warn(`Animation '${name}' not found`);
                return this;
            }
            
            this.currentAnimation = animation;
            this.currentAnimationName = name;
            this.frameIndex = 0;
            this.frameTime = 0;
            this.isPlaying = true;
            this.loop = animation.loop;
            
            this._updateFrame();
            
            return this;
        }

        /**
         * 애니메이션 정지
         */
        stop() {
            this.isPlaying = false;
            return this;
        }

        /**
         * 애니메이션 일시정지
         */
        pause() {
            this.isPlaying = false;
            return this;
        }

        /**
         * 애니메이션 재개
         */
        resume() {
            this.isPlaying = true;
            return this;
        }

        update(deltaTime) {
            if (!this.isPlaying || !this.currentAnimation) return;
            
            this.frameTime += deltaTime * this.speed;
            
            const frameDuration = 1 / this.currentAnimation.frameRate;
            
            while (this.frameTime >= frameDuration) {
                this.frameTime -= frameDuration;
                this._nextFrame();
            }
        }

        _nextFrame() {
            const animation = this.currentAnimation;
            const totalFrames = animation.frames.length;
            
            this.frameIndex++;
            
            if (this.frameIndex >= totalFrames) {
                if (this.loop) {
                    this.frameIndex = 0;
                } else {
                    this.frameIndex = totalFrames - 1;
                    this.isPlaying = false;
                    if (this.onComplete) {
                        this.onComplete(this.currentAnimationName);
                    }
                    return;
                }
            }
            
            this._updateFrame();
            
            if (this.onFrameChange) {
                this.onFrameChange(this.frameIndex, this.currentAnimationName);
            }
        }

        _updateFrame() {
            if (this.spriteComponent && this.currentAnimation) {
                const frame = this.currentAnimation.frames[this.frameIndex];
                this.spriteComponent.setFrame(frame);
            }
        }

        /**
         * 현재 애니메이션 이름 가져오기
         */
        getCurrentAnimation() {
            return this.currentAnimationName;
        }

        /**
         * 재생 중인지 확인
         */
        getIsPlaying() {
            return this.isPlaying;
        }
    }

    /**
     * 물리 컴포넌트
     */
    class PhysicsComponent {
        constructor(options = {}) {
            this.entity = null;
            
            // 물리 속성
            this.mass = options.mass || 1;
            this.friction = options.friction || 0.1;
            this.bounce = options.bounce || 0;
            this.gravity = options.gravity !== undefined ? options.gravity : 980;
            
            // 충돌 속성
            this.collisionEnabled = options.collisionEnabled !== undefined ? options.collisionEnabled : true;
            this.collisionLayer = options.collisionLayer || 0;
            this.collisionMask = options.collisionMask || 0xFFFFFFFF;
            
            // 히트박스 오프셋
            this.hitboxOffsetX = options.hitboxOffsetX || 0;
            this.hitboxOffsetY = options.hitboxOffsetY || 0;
            this.hitboxWidth = options.hitboxWidth || null;
            this.hitboxHeight = options.hitboxHeight || null;
            
            // 바닥 체크
            this.grounded = false;
            this.groundLevel = options.groundLevel || 0;
            
            // 힘 축적
            this.forces = new Vector3();
        }

        update(deltaTime) {
            const entity = this.entity;
            
            // 중력 적용
            if (entity.position.z > this.groundLevel || entity.velocity.z > 0) {
                this.forces.z -= this.gravity * this.mass;
            }
            
            // 힘을 가속도로 변환 (F = ma)
            entity.acceleration.set(
                this.forces.x / this.mass,
                this.forces.y / this.mass,
                this.forces.z / this.mass
            );
            
            // 속도에 마찰 적용
            if (this.grounded) {
                entity.velocity.x *= (1 - this.friction);
                entity.velocity.y *= (1 - this.friction);
            }
            
            // 바닥 충돌 체크
            if (entity.position.z <= this.groundLevel && entity.velocity.z < 0) {
                entity.position.z = this.groundLevel;
                entity.velocity.z *= -this.bounce;
                this.grounded = true;
                
                if (Math.abs(entity.velocity.z) < 1) {
                    entity.velocity.z = 0;
                }
            } else {
                this.grounded = false;
            }
            
            // 힘 초기화
            this.forces.reset();
        }

        /**
         * 힘 적용
         */
        applyForce(x, y, z = 0) {
            this.forces.x += x;
            this.forces.y += y;
            this.forces.z += z;
        }

        /**
         * 충격 적용 (즉시 속도 변경)
         */
        applyImpulse(x, y, z = 0) {
            const entity = this.entity;
            entity.velocity.x += x / this.mass;
            entity.velocity.y += y / this.mass;
            entity.velocity.z += z / this.mass;
        }

        /**
         * 점프
         */
        jump(force) {
            if (this.grounded) {
                this.entity.velocity.z = force;
                this.grounded = false;
            }
        }

        /**
         * 히트박스 가져오기
         */
        getHitbox() {
            const entity = this.entity;
            const width = this.hitboxWidth || entity.width;
            const height = this.hitboxHeight || entity.height;
            
            return {
                x: entity.position.x + this.hitboxOffsetX - width / 2,
                y: entity.position.y + this.hitboxOffsetY - height / 2,
                width: width,
                height: height
            };
        }

        /**
         * 충돌 체크 (AABB)
         */
        checkCollision(other) {
            if (!this.collisionEnabled || !other.collisionEnabled) return false;
            if ((this.collisionMask & other.collisionLayer) === 0) return false;
            
            const a = this.getHitbox();
            const b = other.getHitbox();
            
            return a.x < b.x + b.width &&
                   a.x + a.width > b.x &&
                   a.y < b.y + b.height &&
                   a.y + a.height > b.y;
        }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // 조명 시스템
    // ═══════════════════════════════════════════════════════════════════════════

    /**
     * 조명 기본 클래스
     */
    class Light {
        constructor(options = {}) {
            this.position = new Vector3(
                options.x || 0,
                options.y || 0,
                options.z || 100
            );
            
            this.color = options.color || { r: 255, g: 255, b: 255 };
            this.intensity = options.intensity || 1;
            this.enabled = options.enabled !== undefined ? options.enabled : true;
        }

        /**
         * 특정 지점의 조명 강도 계산
         */
        calculateIntensityAt(worldX, worldY, worldZ) {
            return this.intensity;
        }
    }

    /**
     * 점 광원
     */
    class PointLight extends Light {
        constructor(options = {}) {
            super(options);
            
            this.radius = options.radius || 200;
            this.falloff = options.falloff || 2; // 감쇠 지수
        }

        calculateIntensityAt(worldX, worldY, worldZ) {
            if (!this.enabled) return 0;
            
            const distance = Utils.distance3D(
                this.position.x, this.position.y, this.position.z,
                worldX, worldY, worldZ
            );
            
            if (distance > this.radius) return 0;
            
            // 감쇠 계산
            const attenuation = Math.pow(1 - (distance / this.radius), this.falloff);
            return this.intensity * attenuation;
        }
    }

    /**
     * 방향 광원 (태양광 등)
     */
    class DirectionalLight extends Light {
        constructor(options = {}) {
            super(options);
            
            // 빛의 방향 (정규화된 벡터)
            this.direction = new Vector3(
                options.directionX || -1,
                options.directionY || -1,
                options.directionZ || -1
            ).normalize();
        }

        calculateIntensityAt(worldX, worldY, worldZ) {
            if (!this.enabled) return 0;
            return this.intensity;
        }

        /**
         * 그림자 방향 계산
         */
        getShadowDirection() {
            return this.direction.clone().multiply(-1);
        }
    }

    /**
     * 주변광
     */
    class AmbientLight extends Light {
        constructor(options = {}) {
            super(options);
            this.intensity = options.intensity || 0.3;
        }

        calculateIntensityAt(worldX, worldY, worldZ) {
            return this.enabled ? this.intensity : 0;
        }
    }

    /**
     * 조명 관리자
     */
    class LightingSystem {
        constructor() {
            this.lights = [];
            this.ambientLight = new AmbientLight({ intensity: 0.2 });
            
            // 조명 맵 캔버스 (오프스크린)
            this.lightMapCanvas = document.createElement('canvas');
            this.lightMapCtx = this.lightMapCanvas.getContext('2d');
            
            // 설정
            this.lightMapScale = 0.25; // 성능을 위해 낮은 해상도 사용
            this.blendMode = 'multiply';
        }

        /**
         * 조명 추가
         */
        addLight(light) {
            this.lights.push(light);
            return light;
        }

        /**
         * 조명 제거
         */
        removeLight(light) {
            const index = this.lights.indexOf(light);
            if (index !== -1) {
                this.lights.splice(index, 1);
            }
        }

        /**
         * 조명 맵 크기 설정
         */
        setSize(width, height) {
            this.lightMapCanvas.width = Math.floor(width * this.lightMapScale);
            this.lightMapCanvas.height = Math.floor(height * this.lightMapScale);
        }

        /**
         * 특정 지점의 조명 색상 계산
         */
        calculateLightAt(worldX, worldY, worldZ) {
            let r = 0, g = 0, b = 0;
            
            // 주변광
            const ambientIntensity = this.ambientLight.calculateIntensityAt(worldX, worldY, worldZ);
            r += this.ambientLight.color.r * ambientIntensity;
            g += this.ambientLight.color.g * ambientIntensity;
            b += this.ambientLight.color.b * ambientIntensity;
            
            // 모든 조명에서 기여도 계산
            for (const light of this.lights) {
                const intensity = light.calculateIntensityAt(worldX, worldY, worldZ);
                if (intensity > 0) {
                    r += light.color.r * intensity;
                    g += light.color.g * intensity;
                    b += light.color.b * intensity;
                }
            }
            
            return {
                r: Utils.clamp(r, 0, 255),
                g: Utils.clamp(g, 0, 255),
                b: Utils.clamp(b, 0, 255)
            };
        }

        /**
         * 조명 맵 렌더링
         */
        renderLightMap(camera, projection) {
            const ctx = this.lightMapCtx;
            const width = this.lightMapCanvas.width;
            const height = this.lightMapCanvas.height;
            
            // 배경을 주변광 색상으로 채우기
            const ambient = this.ambientLight;
            ctx.fillStyle = Utils.color.rgba(
                ambient.color.r * ambient.intensity,
                ambient.color.g * ambient.intensity,
                ambient.color.b * ambient.intensity
            );
            ctx.fillRect(0, 0, width, height);
            
            // 가산 블렌딩 모드
            ctx.globalCompositeOperation = 'lighter';
            
            // 각 조명 렌더링
            for (const light of this.lights) {
                if (!light.enabled) continue;
                
                if (light instanceof PointLight) {
                    this._renderPointLight(ctx, light, camera, projection);
                }
            }
            
            ctx.globalCompositeOperation = 'source-over';
        }

        _renderPointLight(ctx, light, camera, projection) {
            const screenPos = camera.worldToScreen(
                projection,
                light.position.x,
                light.position.y,
                light.position.z
            );
            
            const scaledX = screenPos.x * this.lightMapScale;
            const scaledY = screenPos.y * this.lightMapScale;
            const scaledRadius = light.radius * camera.zoom * this.lightMapScale;
            
            // 방사형 그라디언트로 부드러운 조명 효과
            const gradient = ctx.createRadialGradient(
                scaledX, scaledY, 0,
                scaledX, scaledY, scaledRadius
            );
            
            const color = light.color;
            const intensity = light.intensity;
            
            gradient.addColorStop(0, Utils.color.rgba(
                color.r * intensity,
                color.g * intensity,
                color.b * intensity,
                intensity
            ));
            gradient.addColorStop(1, Utils.color.rgba(color.r, color.g, color.b, 0));
            
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(scaledX, scaledY, scaledRadius, 0, Math.PI * 2);
            ctx.fill();
        }

        /**
         * 조명 맵을 메인 캔버스에 적용
         */
        applyLightMap(mainCtx) {
            mainCtx.save();
            mainCtx.globalCompositeOperation = this.blendMode;
            mainCtx.drawImage(
                this.lightMapCanvas,
                0, 0,
                this.lightMapCanvas.width, this.lightMapCanvas.height,
                0, 0,
                mainCtx.canvas.width, mainCtx.canvas.height
            );
            mainCtx.restore();
        }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // 파티클 시스템
    // ═══════════════════════════════════════════════════════════════════════════

    /**
     * 단일 파티클
     */
    class Particle {
        constructor() {
            this.reset();
        }

        reset() {
            this.position = new Vector3();
            this.velocity = new Vector3();
            this.acceleration = new Vector3();
            
            this.life = 0;
            this.maxLife = 1;
            
            this.size = 4;
            this.startSize = 4;
            this.endSize = 0;
            
            this.rotation = 0;
            this.rotationSpeed = 0;
            
            this.color = { r: 255, g: 255, b: 255 };
            this.startColor = { r: 255, g: 255, b: 255 };
            this.endColor = { r: 255, g: 255, b: 255 };
            
            this.alpha = 1;
            this.startAlpha = 1;
            this.endAlpha = 0;
            
            this.active = false;
        }

        update(deltaTime) {
            if (!this.active) return;
            
            this.life += deltaTime;
            
            if (this.life >= this.maxLife) {
                this.active = false;
                return;
            }
            
            // 수명 비율
            const t = this.life / this.maxLife;
            
            // 물리 업데이트
            this.velocity.add(Vector3.multiply(this.acceleration, deltaTime));
            this.position.add(Vector3.multiply(this.velocity, deltaTime));
            
            // 회전
            this.rotation += this.rotationSpeed * deltaTime;
            
            // 크기 보간
            this.size = Utils.lerp(this.startSize, this.endSize, t);
            
            // 색상 보간
            this.color = Utils.color.lerpColor(this.startColor, this.endColor, t);
            
            // 알파 보간
            this.alpha = Utils.lerp(this.startAlpha, this.endAlpha, t);
        }
    }

    /**
     * 파티클 이미터
     */
    class ParticleEmitter {
        constructor(options = {}) {
            // 위치
            this.position = new Vector3(
                options.x || 0,
                options.y || 0,
                options.z || 0
            );
            
            // 파티클 설정
            this.maxParticles = options.maxParticles || 500;
            this.emissionRate = options.emissionRate || 50; // 초당 파티클 수
            this.emissionAccumulator = 0;
            
            // 파티클 풀
            this.particles = [];
            for (let i = 0; i < this.maxParticles; i++) {
                this.particles.push(new Particle());
            }
            
            // 발사 설정
            this.spread = options.spread || Math.PI * 2; // 발사 각도 범위
            this.direction = options.direction || -Math.PI / 2; // 기본 위 방향
            this.minSpeed = options.minSpeed || 50;
            this.maxSpeed = options.maxSpeed || 100;
            
            // 파티클 속성 범위
            this.minLife = options.minLife || 0.5;
            this.maxLife = options.maxLife || 2;
            
            this.minSize = options.minSize || 2;
            this.maxSize = options.maxSize || 8;
            this.endSize = options.endSize || 0;
            
            this.startColor = options.startColor || { r: 255, g: 255, b: 255 };
            this.endColor = options.endColor || { r: 255, g: 255, b: 255 };
            
            this.startAlpha = options.startAlpha || 1;
            this.endAlpha = options.endAlpha || 0;
            
            // 물리
            this.gravity = options.gravity !== undefined ? options.gravity : 0;
            this.friction = options.friction || 0;
            
            // 상태
            this.active = options.active !== undefined ? options.active : true;
            this.burst = false;
            
            // 렌더링 설정
            this.blendMode = options.blendMode || 'source-over';
            this.shape = options.shape || 'circle'; // circle, square, star
        }

        /**
         * 업데이트
         */
        update(deltaTime) {
            // 활성 파티클 업데이트
            for (const particle of this.particles) {
                if (particle.active) {
                    // 중력 적용
                    particle.acceleration.z = -this.gravity;
                    
                    // 마찰 적용
                    particle.velocity.multiply(1 - this.friction * deltaTime);
                    
                    particle.update(deltaTime);
                }
            }
            
            // 새 파티클 발사
            if (this.active) {
                this.emissionAccumulator += this.emissionRate * deltaTime;
                
                while (this.emissionAccumulator >= 1) {
                    this.emissionAccumulator -= 1;
                    this._emitParticle();
                }
            }
        }

        _emitParticle() {
            // 비활성 파티클 찾기
            const particle = this.particles.find(p => !p.active);
            if (!particle) return;
            
            // 파티클 초기화
            particle.reset();
            particle.active = true;
            
            // 위치
            particle.position.copy(this.position);
            
            // 속도 (방향과 스프레드 기반)
            const angle = this.direction + Utils.randomRange(-this.spread / 2, this.spread / 2);
            const speed = Utils.randomRange(this.minSpeed, this.maxSpeed);
            const elevation = Utils.randomRange(0, Math.PI / 4); // 3D 확산
            
            particle.velocity.set(
                Math.cos(angle) * Math.cos(elevation) * speed,
                Math.sin(angle) * Math.cos(elevation) * speed,
                Math.sin(elevation) * speed
            );
            
            // 수명
            particle.maxLife = Utils.randomRange(this.minLife, this.maxLife);
            
            // 크기
            particle.startSize = Utils.randomRange(this.minSize, this.maxSize);
            particle.endSize = this.endSize;
            particle.size = particle.startSize;
            
            // 색상
            particle.startColor = { ...this.startColor };
            particle.endColor = { ...this.endColor };
            particle.color = { ...this.startColor };
            
            // 알파
            particle.startAlpha = this.startAlpha;
            particle.endAlpha = this.endAlpha;
            particle.alpha = this.startAlpha;
            
            // 회전
            particle.rotation = Utils.randomRange(0, Math.PI * 2);
            particle.rotationSpeed = Utils.randomRange(-Math.PI, Math.PI);
        }

        /**
         * 버스트 발사 (한 번에 여러 개)
         */
        emit(count) {
            for (let i = 0; i < count; i++) {
                this._emitParticle();
            }
        }

        /**
         * 렌더링
         */
        render(ctx, camera, projection) {
            ctx.save();
            ctx.globalCompositeOperation = this.blendMode;
            
            for (const particle of this.particles) {
                if (!particle.active) continue;
                
                const screenPos = camera.worldToScreen(
                    projection,
                    particle.position.x,
                    particle.position.y,
                    particle.position.z
                );
                
                const size = particle.size * camera.zoom;
                
                ctx.globalAlpha = particle.alpha;
                ctx.fillStyle = Utils.color.rgba(
                    particle.color.r,
                    particle.color.g,
                    particle.color.b
                );
                
                ctx.save();
                ctx.translate(screenPos.x, screenPos.y);
                ctx.rotate(particle.rotation);
                
                switch (this.shape) {
                    case 'circle':
                        ctx.beginPath();
                        ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
                        ctx.fill();
                        break;
                        
                    case 'square':
                        ctx.fillRect(-size / 2, -size / 2, size, size);
                        break;
                        
                    case 'star':
                        this._drawStar(ctx, 0, 0, 5, size / 2, size / 4);
                        break;
                }
                
                ctx.restore();
            }
            
            ctx.restore();
        }

        _drawStar(ctx, cx, cy, spikes, outerRadius, innerRadius) {
            let rot = Math.PI / 2 * 3;
            let x = cx;
            let y = cy;
            const step = Math.PI / spikes;
            
            ctx.beginPath();
            ctx.moveTo(cx, cy - outerRadius);
            
            for (let i = 0; i < spikes; i++) {
                x = cx + Math.cos(rot) * outerRadius;
                y = cy + Math.sin(rot) * outerRadius;
                ctx.lineTo(x, y);
                rot += step;
                
                x = cx + Math.cos(rot) * innerRadius;
                y = cy + Math.sin(rot) * innerRadius;
                ctx.lineTo(x, y);
                rot += step;
            }
            
            ctx.lineTo(cx, cy - outerRadius);
            ctx.closePath();
            ctx.fill();
        }

        /**
         * 활성 파티클 수 가져오기
         */
        getActiveCount() {
            return this.particles.filter(p => p.active).length;
        }

        /**
         * 모든 파티클 정리
         */
        clear() {
            for (const particle of this.particles) {
                particle.active = false;
            }
        }

        /**
         * 이미터 시작
         */
        start() {
            this.active = true;
        }

        /**
         * 이미터 정지
         */
        stop() {
            this.active = false;
        }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // 타일맵 시스템
    // ═══════════════════════════════════════════════════════════════════════════

    /**
     * 등각 타일맵
     */
    class IsometricTilemap {
        constructor(options = {}) {
            // 맵 크기
            this.width = options.width || 10;
            this.height = options.height || 10;
            this.layers = options.layers || 1;
            
            // 타일 데이터
            this.data = [];
            for (let z = 0; z < this.layers; z++) {
                this.data[z] = [];
                for (let y = 0; y < this.height; y++) {
                    this.data[z][y] = [];
                    for (let x = 0; x < this.width; x++) {
                        this.data[z][y][x] = 0;
                    }
                }
            }
            
            // 타일 정의
            this.tileDefinitions = new Map();
            
            // 타일셋 이미지
            this.tileset = options.tileset || null;
            this.tileWidth = options.tileWidth || 64;
            this.tileHeight = options.tileHeight || 32;
            this.tileDepth = options.tileDepth || 16; // Z축 높이
            
            // 캐시
            this.renderCache = null;
            this.cacheInvalid = true;
        }

        /**
         * 타일 정의 추가
         */
        defineTile(id, config) {
            this.tileDefinitions.set(id, {
                tilesetX: config.tilesetX || 0,
                tilesetY: config.tilesetY || 0,
                solid: config.solid || false,
                height: config.height || 0,
                color: config.color || null,
                ...config
            });
            return this;
        }

        /**
         * 타일 설정
         */
        setTile(x, y, z, tileId) {
            if (this._isValidPosition(x, y, z)) {
                this.data[z][y][x] = tileId;
                this.cacheInvalid = true;
            }
            return this;
        }

        /**
         * 타일 가져오기
         */
        getTile(x, y, z) {
            if (this._isValidPosition(x, y, z)) {
                return this.data[z][y][x];
            }
            return 0;
        }

        /**
         * 타일 정의 가져오기
         */
        getTileDefinition(tileId) {
            return this.tileDefinitions.get(tileId);
        }

        _isValidPosition(x, y, z) {
            return x >= 0 && x < this.width &&
                   y >= 0 && y < this.height &&
                   z >= 0 && z < this.layers;
        }

        /**
         * 데이터로 맵 채우기
         */
        fill(layerIndex, data) {
            if (layerIndex < 0 || layerIndex >= this.layers) return;
            
            for (let y = 0; y < Math.min(data.length, this.height); y++) {
                for (let x = 0; x < Math.min(data[y].length, this.width); x++) {
                    this.data[layerIndex][y][x] = data[y][x];
                }
            }
            this.cacheInvalid = true;
            return this;
        }

        /**
         * 렌더링
         */
        render(ctx, camera, projection) {
            // 깊이 정렬을 위해 타일들을 수집
            const tilesToRender = [];
            
            for (let z = 0; z < this.layers; z++) {
                for (let y = 0; y < this.height; y++) {
                    for (let x = 0; x < this.width; x++) {
                        const tileId = this.data[z][y][x];
                        if (tileId === 0) continue;
                        
                        const def = this.getTileDefinition(tileId);
                        if (!def) continue;
                        
                        // 가시성 체크
                        if (!camera.isVisible(projection, x, y, z, this.tileWidth, this.tileHeight)) {
                            continue;
                        }
                        
                        tilesToRender.push({
                            x, y, z,
                            tileId,
                            def,
                            depth: projection.calculateDepth(x, y, z + (def.height || 0))
                        });
                    }
                }
            }
            
            // 깊이순 정렬
            tilesToRender.sort((a, b) => a.depth - b.depth);
            
            // 렌더링
            for (const tile of tilesToRender) {
                this._renderTile(ctx, camera, projection, tile);
            }
        }

        _renderTile(ctx, camera, projection, tile) {
            const { x, y, z, def } = tile;
            
            const screenPos = camera.worldToScreen(projection, x, y, z);
            const tileWidth = this.tileWidth * camera.zoom;
            const tileHeight = this.tileHeight * camera.zoom;
            
            ctx.save();
            ctx.translate(screenPos.x, screenPos.y);
            
            if (this.tileset && this.tileset.complete) {
                // 타일셋에서 타일 그리기
                ctx.drawImage(
                    this.tileset,
                    def.tilesetX * this.tileWidth,
                    def.tilesetY * this.tileHeight,
                    this.tileWidth,
                    this.tileHeight + this.tileDepth,
                    -tileWidth / 2,
                    -tileHeight - this.tileDepth * camera.zoom,
                    tileWidth,
                    (this.tileHeight + this.tileDepth) * camera.zoom
                );
            } else if (def.color) {
                // 색상으로 타일 그리기 (타일셋 없을 때)
                this._renderColoredTile(ctx, tileWidth, tileHeight, def);
            }
            
            ctx.restore();
        }

        _renderColoredTile(ctx, tileWidth, tileHeight, def) {
            const color = def.color;
            const depth = this.tileDepth * (def.height || 1);
            
            // 상단 면
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.moveTo(0, -tileHeight / 2 - depth);
            ctx.lineTo(tileWidth / 2, -depth);
            ctx.lineTo(0, tileHeight / 2 - depth);
            ctx.lineTo(-tileWidth / 2, -depth);
            ctx.closePath();
            ctx.fill();
            
            // 왼쪽 면 (어두운 색)
            const leftColor = Utils.color.hexToRgb(color);
            ctx.fillStyle = Utils.color.rgba(
                leftColor.r * 0.7,
                leftColor.g * 0.7,
                leftColor.b * 0.7
            );
            ctx.beginPath();
            ctx.moveTo(-tileWidth / 2, -depth);
            ctx.lineTo(0, tileHeight / 2 - depth);
            ctx.lineTo(0, tileHeight / 2);
            ctx.lineTo(-tileWidth / 2, 0);
            ctx.closePath();
            ctx.fill();
            
            // 오른쪽 면 (더 어두운 색)
            ctx.fillStyle = Utils.color.rgba(
                leftColor.r * 0.5,
                leftColor.g * 0.5,
                leftColor.b * 0.5
            );
            ctx.beginPath();
            ctx.moveTo(tileWidth / 2, -depth);
            ctx.lineTo(0, tileHeight / 2 - depth);
            ctx.lineTo(0, tileHeight / 2);
            ctx.lineTo(tileWidth / 2, 0);
            ctx.closePath();
            ctx.fill();
            
            // 윤곽선
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
            ctx.lineWidth = 1;
            
            // 상단 면 윤곽선
            ctx.beginPath();
            ctx.moveTo(0, -tileHeight / 2 - depth);
            ctx.lineTo(tileWidth / 2, -depth);
            ctx.lineTo(0, tileHeight / 2 - depth);
            ctx.lineTo(-tileWidth / 2, -depth);
            ctx.closePath();
            ctx.stroke();
        }

        /**
         * 월드 좌표에서 충돌하는 타일 찾기
         */
        getTileAt(worldX, worldY, worldZ) {
            const tileX = Math.floor(worldX);
            const tileY = Math.floor(worldY);
            const tileZ = Math.floor(worldZ);
            
            return {
                x: tileX,
                y: tileY,
                z: tileZ,
                tileId: this.getTile(tileX, tileY, tileZ)
            };
        }

        /**
         * 충돌 체크
         */
        checkCollision(worldX, worldY, worldZ, width, height) {
            // 점유하는 타일 범위 계산
            const startX = Math.floor(worldX - width / 2);
            const endX = Math.floor(worldX + width / 2);
            const startY = Math.floor(worldY - height / 2);
            const endY = Math.floor(worldY + height / 2);
            const tileZ = Math.floor(worldZ);
            
            for (let y = startY; y <= endY; y++) {
                for (let x = startX; x <= endX; x++) {
                    const tileId = this.getTile(x, y, tileZ);
                    if (tileId > 0) {
                        const def = this.getTileDefinition(tileId);
                        if (def && def.solid) {
                            return {
                                collision: true,
                                tile: { x, y, z: tileZ, tileId, def }
                            };
                        }
                    }
                }
            }
            
            return { collision: false, tile: null };
        }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // 씬 관리
    // ═══════════════════════════════════════════════════════════════════════════

    /**
     * 씬
     */
    class Scene {
        constructor(name) {
            this.name = name;
            this.entities = [];
            this.entityMap = new Map();
            
            // 시스템들
            this.tilemap = null;
            this.lightingSystem = new LightingSystem();
            this.particleEmitters = [];
            
            // 카메라
            this.camera = new Camera();
            
            // 투영
            this.projection = new IsometricProjection();
            
            // 렌더링 레이어
            this.layers = {
                background: [],
                main: [],
                foreground: [],
                ui: []
            };
            
            // 상태
            this.paused = false;
            
            // 콜백
            this.onUpdate = null;
            this.onRender = null;
            this.onEnter = null;
            this.onExit = null;
        }

        /**
         * 엔티티 추가
         */
        addEntity(entity, layer = 'main') {
            entity.scene = this;
            this.entities.push(entity);
            this.entityMap.set(entity.id, entity);
            
            if (this.layers[layer]) {
                this.layers[layer].push(entity);
            }
            
            return entity;
        }

        /**
         * 엔티티 제거
         */
        removeEntity(entity) {
            const index = this.entities.indexOf(entity);
            if (index !== -1) {
                this.entities.splice(index, 1);
                this.entityMap.delete(entity.id);
                
                // 레이어에서도 제거
                for (const layer of Object.values(this.layers)) {
                    const layerIndex = layer.indexOf(entity);
                    if (layerIndex !== -1) {
                        layer.splice(layerIndex, 1);
                    }
                }
            }
        }

        /**
         * ID로 엔티티 찾기
         */
        getEntityById(id) {
            return this.entityMap.get(id);
        }

        /**
         * 태그로 엔티티들 찾기
         */
        getEntitiesByTag(tag) {
            return this.entities.filter(entity => entity.hasTag(tag));
        }

        /**
         * 파티클 이미터 추가
         */
        addParticleEmitter(emitter) {
            this.particleEmitters.push(emitter);
            return emitter;
        }

        /**
         * 파티클 이미터 제거
         */
        removeParticleEmitter(emitter) {
            const index = this.particleEmitters.indexOf(emitter);
            if (index !== -1) {
                this.particleEmitters.splice(index, 1);
            }
        }

        /**
         * 업데이트
         */
        update(deltaTime) {
            if (this.paused) return;
            
            // 카메라 업데이트
            this.camera.update(deltaTime);
            
            // 엔티티 업데이트
            for (const entity of this.entities) {
                if (entity.active) {
                    entity.update(deltaTime);
                }
            }
            
            // 파티클 업데이트
            for (const emitter of this.particleEmitters) {
                emitter.update(deltaTime);
            }
            
            // 콜백
            if (this.onUpdate) {
                this.onUpdate(deltaTime);
            }
        }

        /**
         * 렌더링
         */
        render(ctx) {
            const camera = this.camera;
            const projection = this.projection;
            
            // 조명 맵 렌더링
            this.lightingSystem.setSize(ctx.canvas.width, ctx.canvas.height);
            this.lightingSystem.renderLightMap(camera, projection);
            
            // 배경 레이어
            this._renderLayer(ctx, 'background');
            
            // 타일맵 렌더링
            if (this.tilemap) {
                this.tilemap.render(ctx, camera, projection);
            }
            
            // 메인 레이어 (깊이 정렬)
            this._renderSortedLayer(ctx, 'main');
            
            // 파티클 렌더링
            for (const emitter of this.particleEmitters) {
                emitter.render(ctx, camera, projection);
            }
            
            // 조명 적용
            this.lightingSystem.applyLightMap(ctx);
            
            // 전경 레이어
            this._renderLayer(ctx, 'foreground');
            
            // UI 레이어 (카메라 영향 안 받음)
            this._renderUILayer(ctx);
            
            // 콜백
            if (this.onRender) {
                this.onRender(ctx);
            }
        }

        _renderLayer(ctx, layerName) {
            const layer = this.layers[layerName];
            if (!layer) return;
            
            for (const entity of layer) {
                if (entity.visible) {
                    entity.render(ctx, this.camera, this.projection);
                }
            }
        }

        _renderSortedLayer(ctx, layerName) {
            const layer = this.layers[layerName];
            if (!layer) return;
            
            // 깊이순 정렬
            const sorted = layer
                .filter(e => e.visible)
                .sort((a, b) => a.getDepth(this.projection) - b.getDepth(this.projection));
            
            for (const entity of sorted) {
                entity.render(ctx, this.camera, this.projection);
            }
        }

        _renderUILayer(ctx) {
            const layer = this.layers.ui;
            if (!layer) return;
            
            ctx.save();
            // UI는 카메라 변환 없이 렌더링
            for (const entity of layer) {
                if (entity.visible && entity.renderUI) {
                    entity.renderUI(ctx);
                }
            }
            ctx.restore();
        }

        /**
         * 씬 진입
         */
        enter() {
            if (this.onEnter) {
                this.onEnter();
            }
        }

        /**
         * 씬 종료
         */
        exit() {
            if (this.onExit) {
                this.onExit();
            }
        }

        /**
         * 일시정지
         */
        pause() {
            this.paused = true;
        }

        /**
         * 재개
         */
        resume() {
            this.paused = false;
        }

        /**
         * 정리
         */
        clear() {
            // 모든 엔티티 파괴
            for (const entity of [...this.entities]) {
                entity.destroy();
            }
            this.entities = [];
            this.entityMap.clear();
            
            // 레이어 정리
            for (const layer of Object.values(this.layers)) {
                layer.length = 0;
            }
            
            // 파티클 정리
            for (const emitter of this.particleEmitters) {
                emitter.clear();
            }
            this.particleEmitters = [];
            
            // 조명 정리
            this.lightingSystem.lights = [];
        }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // 입력 시스템
    // ═══════════════════════════════════════════════════════════════════════════

    /**
     * 입력 관리자
     */
    class InputManager {
        constructor(canvas) {
            this.canvas = canvas;
            
            // 키보드 상태
            this.keys = new Map();
            this.keysJustPressed = new Set();
            this.keysJustReleased = new Set();
            
            // 마우스 상태
            this.mouse = {
                x: 0,
                y: 0,
                worldX: 0,
                worldY: 0,
                buttons: new Map(),
                buttonsJustPressed: new Set(),
                buttonsJustReleased: new Set(),
                wheel: 0
            };
            
            // 터치 상태
            this.touches = new Map();
            
            // 이벤트 리스너 바인딩
            this._bindEvents();
        }

        _bindEvents() {
            // 키보드
            window.addEventListener('keydown', (e) => {
                if (!this.keys.get(e.code)) {
                    this.keysJustPressed.add(e.code);
                }
                this.keys.set(e.code, true);
            });
            
            window.addEventListener('keyup', (e) => {
                this.keys.set(e.code, false);
                this.keysJustReleased.add(e.code);
            });
            
            // 마우스
            this.canvas.addEventListener('mousemove', (e) => {
                const rect = this.canvas.getBoundingClientRect();
                this.mouse.x = e.clientX - rect.left;
                this.mouse.y = e.clientY - rect.top;
            });
            
            this.canvas.addEventListener('mousedown', (e) => {
                if (!this.mouse.buttons.get(e.button)) {
                    this.mouse.buttonsJustPressed.add(e.button);
                }
                this.mouse.buttons.set(e.button, true);
            });
            
            this.canvas.addEventListener('mouseup', (e) => {
                this.mouse.buttons.set(e.button, false);
                this.mouse.buttonsJustReleased.add(e.button);
            });
            
            this.canvas.addEventListener('wheel', (e) => {
                this.mouse.wheel = e.deltaY;
                e.preventDefault();
            }, { passive: false });
            
            // 터치
            this.canvas.addEventListener('touchstart', (e) => {
                for (const touch of e.changedTouches) {
                    const rect = this.canvas.getBoundingClientRect();
                    this.touches.set(touch.identifier, {
                        x: touch.clientX - rect.left,
                        y: touch.clientY - rect.top,
                        startX: touch.clientX - rect.left,
                        startY: touch.clientY - rect.top
                    });
                }
            });
            
            this.canvas.addEventListener('touchmove', (e) => {
                for (const touch of e.changedTouches) {
                    const touchData = this.touches.get(touch.identifier);
                    if (touchData) {
                        const rect = this.canvas.getBoundingClientRect();
                        touchData.x = touch.clientX - rect.left;
                        touchData.y = touch.clientY - rect.top;
                    }
                }
                e.preventDefault();
            }, { passive: false });
            
            this.canvas.addEventListener('touchend', (e) => {
                for (const touch of e.changedTouches) {
                    this.touches.delete(touch.identifier);
                }
            });
            
            // 컨텍스트 메뉴 방지
            this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
        }

        /**
         * 프레임 끝에 호출 - 상태 정리
         */
        update() {
            this.keysJustPressed.clear();
            this.keysJustReleased.clear();
            this.mouse.buttonsJustPressed.clear();
            this.mouse.buttonsJustReleased.clear();
            this.mouse.wheel = 0;
        }

        /**
         * 월드 좌표 업데이트
         */
        updateWorldPosition(camera, projection) {
            const worldPos = camera.screenToWorld(
                projection,
                this.mouse.x,
                this.mouse.y
            );
            this.mouse.worldX = worldPos.x;
            this.mouse.worldY = worldPos.y;
        }

        // 키보드 메서드
        isKeyDown(code) {
            return this.keys.get(code) || false;
        }

        isKeyJustPressed(code) {
            return this.keysJustPressed.has(code);
        }

        isKeyJustReleased(code) {
            return this.keysJustReleased.has(code);
        }

        // 마우스 메서드
        isMouseButtonDown(button = 0) {
            return this.mouse.buttons.get(button) || false;
        }

        isMouseButtonJustPressed(button = 0) {
            return this.mouse.buttonsJustPressed.has(button);
        }

        isMouseButtonJustReleased(button = 0) {
            return this.mouse.buttonsJustReleased.has(button);
        }

        getMousePosition() {
            return new Vector2(this.mouse.x, this.mouse.y);
        }

        getMouseWorldPosition() {
            return new Vector2(this.mouse.worldX, this.mouse.worldY);
        }

        getMouseWheel() {
            return this.mouse.wheel;
        }

        // 터치 메서드
        getTouchCount() {
            return this.touches.size;
        }

        getTouch(index = 0) {
            const touches = Array.from(this.touches.values());
            return touches[index] || null;
        }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // 오디오 시스템
    // ═══════════════════════════════════════════════════════════════════════════

    /**
     * 오디오 관리자
     */
    class AudioManager {
        constructor() {
            this.context = null;
            this.masterGain = null;
            
            this.sounds = new Map();
            this.music = null;
            this.musicGain = null;
            
            this.soundVolume = 1;
            this.musicVolume = 0.5;
            this.masterVolume = 1;
            
            this.initialized = false;
        }

        /**
         * 오디오 컨텍스트 초기화 (사용자 인터랙션 후 호출)
         */
        init() {
            if (this.initialized) return;
            
            try {
                this.context = new (window.AudioContext || window.webkitAudioContext)();
                
                // 마스터 게인
                this.masterGain = this.context.createGain();
                this.masterGain.connect(this.context.destination);
                this.masterGain.gain.value = this.masterVolume;
                
                // 음악 게인
                this.musicGain = this.context.createGain();
                this.musicGain.connect(this.masterGain);
                this.musicGain.gain.value = this.musicVolume;
                
                this.initialized = true;
            } catch (e) {
                console.warn('Web Audio API not supported');
            }
        }

        /**
         * 사운드 로드
         */
        async loadSound(name, url) {
            if (!this.initialized) this.init();
            if (!this.context) return;
            
            try {
                const response = await fetch(url);
                const arrayBuffer = await response.arrayBuffer();
                const audioBuffer = await this.context.decodeAudioData(arrayBuffer);
                
                this.sounds.set(name, audioBuffer);
            } catch (e) {
                console.warn(`Failed to load sound: ${name}`, e);
            }
        }

        /**
         * 사운드 재생
         */
        playSound(name, options = {}) {
            if (!this.context || !this.sounds.has(name)) return null;
            
            const buffer = this.sounds.get(name);
            const source = this.context.createBufferSource();
            source.buffer = buffer;
            
            // 게인 노드
            const gainNode = this.context.createGain();
            gainNode.gain.value = (options.volume || 1) * this.soundVolume;
            
            // 피치 조절
            if (options.pitch) {
                source.playbackRate.value = options.pitch;
            }
            
            // 연결
            source.connect(gainNode);
            gainNode.connect(this.masterGain);
            
            // 루프
            source.loop = options.loop || false;
            
            // 재생
            source.start(0);
            
            return {
                source,
                gainNode,
                stop: () => source.stop(),
                setVolume: (v) => { gainNode.gain.value = v * this.soundVolume; }
            };
        }

        /**
         * 음악 재생
         */
        playMusic(name, fadeIn = 0) {
            if (!this.context || !this.sounds.has(name)) return;
            
            // 기존 음악 정지
            this.stopMusic();
            
            const buffer = this.sounds.get(name);
            const source = this.context.createBufferSource();
            source.buffer = buffer;
            source.loop = true;
            
            source.connect(this.musicGain);
            
            if (fadeIn > 0) {
                this.musicGain.gain.value = 0;
                this.musicGain.gain.linearRampToValueAtTime(
                    this.musicVolume,
                    this.context.currentTime + fadeIn
                );
            }
            
            source.start(0);
            this.music = source;
        }

        /**
         * 음악 정지
         */
        stopMusic(fadeOut = 0) {
            if (!this.music) return;
            
            if (fadeOut > 0 && this.context) {
                this.musicGain.gain.linearRampToValueAtTime(
                    0,
                    this.context.currentTime + fadeOut
                );
                setTimeout(() => {
                    if (this.music) {
                        this.music.stop();
                        this.music = null;
                    }
                }, fadeOut * 1000);
            } else {
                this.music.stop();
                this.music = null;
            }
        }

        /**
         * 볼륨 설정
         */
        setMasterVolume(volume) {
            this.masterVolume = Utils.clamp(volume, 0, 1);
            if (this.masterGain) {
                this.masterGain.gain.value = this.masterVolume;
            }
        }

        setSoundVolume(volume) {
            this.soundVolume = Utils.clamp(volume, 0, 1);
        }

        setMusicVolume(volume) {
            this.musicVolume = Utils.clamp(volume, 0, 1);
            if (this.musicGain) {
                this.musicGain.gain.value = this.musicVolume;
            }
        }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // 트윈/애니메이션 시스템
    // ═══════════════════════════════════════════════════════════════════════════

    /**
     * 트윈
     */
    class Tween {
        constructor(target, properties, duration, options = {}) {
            this.target = target;
            this.properties = properties;
            this.duration = duration;
            
            this.easing = options.easing || Utils.easing.easeOutQuad;
            this.delay = options.delay || 0;
            this.repeat = options.repeat || 0;
            this.yoyo = options.yoyo || false;
            
            this.onStart = options.onStart || null;
            this.onUpdate = options.onUpdate || null;
            this.onComplete = options.onComplete || null;
            
            this.elapsed = 0;
            this.delayElapsed = 0;
            this.repeatCount = 0;
            this.started = false;
            this.completed = false;
            this.reversed = false;
            
            this.startValues = {};
            this.endValues = {};
        }

        _captureStartValues() {
            for (const prop in this.properties) {
                this.startValues[prop] = this.target[prop];
                this.endValues[prop] = this.properties[prop];
            }
        }

        update(deltaTime) {
            if (this.completed) return false;
            
            // 딜레이 처리
            if (this.delayElapsed < this.delay) {
                this.delayElapsed += deltaTime;
                return true;
            }
            
            // 시작 값 캡처
            if (!this.started) {
                this._captureStartValues();
                this.started = true;
                if (this.onStart) this.onStart(this.target);
            }
            
            // 시간 업데이트
            this.elapsed += deltaTime;
            let t = Utils.clamp(this.elapsed / this.duration, 0, 1);
            
            // 요요 처리
            if (this.reversed) {
                t = 1 - t;
            }
            
            // 이징 적용
            const easedT = this.easing(t);
            
            // 속성 업데이트
            for (const prop in this.properties) {
                const start = this.startValues[prop];
                const end = this.endValues[prop];
                this.target[prop] = Utils.lerp(start, end, easedT);
            }
            
            if (this.onUpdate) {
                this.onUpdate(this.target, t);
            }
            
            // 완료 체크
            if (this.elapsed >= this.duration) {
                if (this.repeat === -1 || this.repeatCount < this.repeat) {
                    // 반복
                    this.elapsed = 0;
                    this.repeatCount++;
                    
                    if (this.yoyo) {
                        this.reversed = !this.reversed;
                    }
                } else {
                    // 완료
                    this.completed = true;
                    if (this.onComplete) {
                        this.onComplete(this.target);
                    }
                    return false;
                }
            }
            
            return true;
        }

        /**
         * 정지
         */
        stop() {
            this.completed = true;
        }

        /**
         * 리셋
         */
        reset() {
            this.elapsed = 0;
            this.delayElapsed = 0;
            this.repeatCount = 0;
            this.started = false;
            this.completed = false;
            this.reversed = false;
        }
    }

    /**
     * 트윈 관리자
     */
    class TweenManager {
        constructor() {
            this.tweens = [];
        }

        /**
         * 트윈 생성 및 추가
         */
        create(target, properties, duration, options = {}) {
            const tween = new Tween(target, properties, duration, options);
            this.tweens.push(tween);
            return tween;
        }

        /**
         * 타겟의 모든 트윈 제거
         */
        killTweensOf(target) {
            this.tweens = this.tweens.filter(t => t.target !== target);
        }

        /**
         * 업데이트
         */
        update(deltaTime) {
            this.tweens = this.tweens.filter(tween => tween.update(deltaTime));
        }

        /**
         * 모든 트윈 정리
         */
        clear() {
            this.tweens = [];
        }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // 메인 엔진
    // ═══════════════════════════════════════════════════════════════════════════

    /**
     * 2.5D 캔버스 엔진
     */
    class IsometricEngine {
        constructor(options = {}) {
            // 캔버스 설정
            this.canvas = options.canvas || document.createElement('canvas');
            this.ctx = this.canvas.getContext('2d');
            
            // 크기 설정
            this.width = options.width || 800;
            this.height = options.height || 600;
            this.canvas.width = this.width;
            this.canvas.height = this.height;
            
            // 배경색
            this.backgroundColor = options.backgroundColor || '#1a1a2e';
            
            // 씬 관리
            this.scenes = new Map();
            this.currentScene = null;
            
            // 시스템들
            this.input = new InputManager(this.canvas);
            this.audio = new AudioManager();
            this.tweens = new TweenManager();
            
            // 프레임 관리
            this.targetFPS = options.targetFPS || 60;
            this.frameInterval = 1000 / this.targetFPS;
            this.lastFrameTime = 0;
            this.deltaTime = 0;
            this.accumulator = 0;
            this.fixedDeltaTime = 1 / 60;
            
            // 성능 모니터링
            this.fps = 0;
            this.frameCount = 0;
            this.fpsUpdateTime = 0;
            this.showDebug = options.showDebug || false;
            
            // 상태
            this.running = false;
            this.paused = false;
            
            // 콜백
            this.onPreUpdate = null;
            this.onPostUpdate = null;
            this.onPreRender = null;
            this.onPostRender = null;
            
            // 리사이즈 핸들러
            if (options.autoResize) {
                this._setupAutoResize();
            }
        }

        _setupAutoResize() {
            const resize = () => {
                const parent = this.canvas.parentElement;
                if (parent) {
                    this.setSize(parent.clientWidth, parent.clientHeight);
                }
            };
            
            window.addEventListener('resize', resize);
            resize();
        }

        /**
         * 크기 설정
         */
        setSize(width, height) {
            this.width = width;
            this.height = height;
            this.canvas.width = width;
            this.canvas.height = height;
            
            // 현재 씬의 카메라 뷰포트 업데이트
            if (this.currentScene) {
                this.currentScene.camera.setViewport(width, height);
            }
        }

        /**
         * 씬 추가
         */
        addScene(name, scene) {
            this.scenes.set(name, scene);
            return scene;
        }

        /**
         * 씬 전환
         */
        switchScene(name) {
            const newScene = this.scenes.get(name);
            if (!newScene) {
                console.warn(`Scene '${name}' not found`);
                return;
            }
            
            // 현재 씬 종료
            if (this.currentScene) {
                this.currentScene.exit();
            }
            
            // 새 씬 설정
            this.currentScene = newScene;
            this.currentScene.camera.setViewport(this.width, this.height);
            this.currentScene.enter();
        }

        /**
         * 게임 루프 시작
         */
        start() {
            if (this.running) return;
            
            this.running = true;
            this.lastFrameTime = performance.now();
            this._gameLoop();
        }

        /**
         * 게임 루프 정지
         */
        stop() {
            this.running = false;
        }

        /**
         * 일시정지
         */
        pause() {
            this.paused = true;
        }

        /**
         * 재개
         */
        resume() {
            this.paused = false;
        }

        _gameLoop() {
            if (!this.running) return;
            
            const currentTime = performance.now();
            this.deltaTime = (currentTime - this.lastFrameTime) / 1000;
            this.lastFrameTime = currentTime;
            
            // 프레임 드랍 방지
            if (this.deltaTime > 0.25) {
                this.deltaTime = 0.25;
            }
            
            // FPS 계산
            this.frameCount++;
            if (currentTime - this.fpsUpdateTime >= 1000) {
                this.fps = this.frameCount;
                this.frameCount = 0;
                this.fpsUpdateTime = currentTime;
            }
            
            if (!this.paused) {
                // 고정 시간 업데이트 (물리 등)
                this.accumulator += this.deltaTime;
                while (this.accumulator >= this.fixedDeltaTime) {
                    this._fixedUpdate(this.fixedDeltaTime);
                    this.accumulator -= this.fixedDeltaTime;
                }
                
                // 가변 업데이트
                this._update(this.deltaTime);
            }
            
            // 렌더링
            this._render();
            
            // 입력 상태 정리
            this.input.update();
            
            // 다음 프레임 요청
            requestAnimationFrame(() => this._gameLoop());
        }

        _fixedUpdate(deltaTime) {
            // 물리 등 고정 시간 업데이트가 필요한 작업
        }

        _update(deltaTime) {
            if (this.onPreUpdate) {
                this.onPreUpdate(deltaTime);
            }
            
            // 트윈 업데이트
            this.tweens.update(deltaTime);
            
            // 현재 씬 업데이트
            if (this.currentScene) {
                // 입력의 월드 좌표 업데이트
                this.input.updateWorldPosition(
                    this.currentScene.camera,
                    this.currentScene.projection
                );
                
                this.currentScene.update(deltaTime);
            }
            
            if (this.onPostUpdate) {
                this.onPostUpdate(deltaTime);
            }
        }

        _render() {
            const ctx = this.ctx;
            
            // 화면 클리어
            ctx.fillStyle = this.backgroundColor;
            ctx.fillRect(0, 0, this.width, this.height);
            
            if (this.onPreRender) {
                this.onPreRender(ctx);
            }
            
            // 현재 씬 렌더링
            if (this.currentScene) {
                this.currentScene.render(ctx);
            }
            
            if (this.onPostRender) {
                this.onPostRender(ctx);
            }
            
            // 디버그 정보
            if (this.showDebug) {
                this._renderDebug(ctx);
            }
        }

        _renderDebug(ctx) {
            ctx.save();
            
            ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            ctx.fillRect(10, 10, 200, 100);
            
            ctx.fillStyle = '#00ff00';
            ctx.font = '14px monospace';
            ctx.textBaseline = 'top';
            
            ctx.fillText(`FPS: ${this.fps}`, 20, 20);
            ctx.fillText(`Delta: ${(this.deltaTime * 1000).toFixed(2)}ms`, 20, 40);
            
            if (this.currentScene) {
                ctx.fillText(`Entities: ${this.currentScene.entities.length}`, 20, 60);
                
                let particleCount = 0;
                for (const emitter of this.currentScene.particleEmitters) {
                    particleCount += emitter.getActiveCount();
                }
                ctx.fillText(`Particles: ${particleCount}`, 20, 80);
            }
            
            ctx.restore();
        }

        /**
         * 스크린샷 캡처
         */
        captureScreenshot() {
            return this.canvas.toDataURL('image/png');
        }

        /**
         * 캔버스를 DOM에 추가
         */
        appendTo(parent) {
            if (typeof parent === 'string') {
                parent = document.querySelector(parent);
            }
            if (parent) {
                parent.appendChild(this.canvas);
            }
            return this;
        }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // 프리셋 컴포넌트들
    // ═══════════════════════════════════════════════════════════════════════════

    /**
     * 이소메트릭 큐브 렌더러
     */
    class IsoCubeRenderer {
        constructor(options = {}) {
            this.entity = null;
            
            this.width = options.width || 32;
            this.height = options.height || 32;
            this.depth = options.depth || 32;
            
            this.topColor = options.topColor || '#4a9eff';
            this.leftColor = options.leftColor || '#2d6cb5';
            this.rightColor = options.rightColor || '#1a4a80';
            
            this.strokeColor = options.strokeColor || null;
            this.strokeWidth = options.strokeWidth || 1;
        }

        render(ctx, camera, projection) {
            const entity = this.entity;
            const screenPos = entity.getScreenPosition(camera, projection);
            
            const w = this.width * camera.zoom * entity.scale.x;
            const h = this.height * camera.zoom * entity.scale.y;
            const d = this.depth * camera.zoom;
            
            ctx.save();
            ctx.translate(screenPos.x, screenPos.y);
            ctx.globalAlpha = entity.alpha;
            
            // 상단 면
            ctx.fillStyle = this.topColor;
            ctx.beginPath();
            ctx.moveTo(0, -h / 2 - d);
            ctx.lineTo(w / 2, -d);
            ctx.lineTo(0, h / 2 - d);
            ctx.lineTo(-w / 2, -d);
            ctx.closePath();
            ctx.fill();
            
            // 왼쪽 면
            ctx.fillStyle = this.leftColor;
            ctx.beginPath();
            ctx.moveTo(-w / 2, -d);
            ctx.lineTo(0, h / 2 - d);
            ctx.lineTo(0, h / 2);
            ctx.lineTo(-w / 2, 0);
            ctx.closePath();
            ctx.fill();
            
            // 오른쪽 면
            ctx.fillStyle = this.rightColor;
            ctx.beginPath();
            ctx.moveTo(w / 2, -d);
            ctx.lineTo(0, h / 2 - d);
            ctx.lineTo(0, h / 2);
            ctx.lineTo(w / 2, 0);
            ctx.closePath();
            ctx.fill();
            
            // 윤곽선
            if (this.strokeColor) {
                ctx.strokeStyle = this.strokeColor;
                ctx.lineWidth = this.strokeWidth;
                
                // 모든 면 윤곽선
                ctx.beginPath();
                
                // 상단
                ctx.moveTo(0, -h / 2 - d);
                ctx.lineTo(w / 2, -d);
                ctx.lineTo(0, h / 2 - d);
                ctx.lineTo(-w / 2, -d);
                ctx.closePath();
                
                // 왼쪽
                ctx.moveTo(-w / 2, -d);
                ctx.lineTo(-w / 2, 0);
                ctx.lineTo(0, h / 2);
                ctx.lineTo(0, h / 2 - d);
                
                // 오른쪽
                ctx.moveTo(w / 2, -d);
                ctx.lineTo(w / 2, 0);
                ctx.lineTo(0, h / 2);
                
                ctx.stroke();
            }
            
            ctx.restore();
        }
    }

    /**
     * 빌보드 스프라이트 (항상 카메라를 향함)
     */
    class BillboardSprite {
        constructor(options = {}) {
            this.entity = null;
            
            this.image = options.image || null;
            this.width = options.width || 32;
            this.height = options.height || 32;
            
            this.pivotX = options.pivotX || 0.5;
            this.pivotY = options.pivotY || 1;
            
            this.tint = options.tint || null;
        }

        render(ctx, camera, projection) {
            const entity = this.entity;
            if (!this.image || !this.image.complete) return;
            
            const screenPos = entity.getScreenPosition(camera, projection);
            
            const w = this.width * camera.zoom * entity.scale.x;
            const h = this.height * camera.zoom * entity.scale.y;
            
            ctx.save();
            ctx.translate(screenPos.x, screenPos.y);
            ctx.globalAlpha = entity.alpha;
            
            ctx.drawImage(
                this.image,
                -w * this.pivotX,
                -h * this.pivotY,
                w,
                h
            );
            
            ctx.restore();
        }

        setImage(image) {
            this.image = image;
        }
    }

    /**
     * 그림자 컴포넌트
     */
    class ShadowComponent {
        constructor(options = {}) {
            this.entity = null;
            
            this.radius = options.radius || 20;
            this.color = options.color || 'rgba(0, 0, 0, 0.3)';
            this.blur = options.blur || 5;
            this.offsetY = options.offsetY || 0;
        }

        render(ctx, camera, projection) {
            const entity = this.entity;
            
            // Z=0에 그림자 투영
            const shadowPos = camera.worldToScreen(
                projection,
                entity.position.x,
                entity.position.y,
                0
            );
            
            // 높이에 따른 그림자 크기 조절
            const heightFactor = 1 - Math.min(entity.position.z / 200, 0.5);
            const radius = this.radius * camera.zoom * heightFactor;
            
            ctx.save();
            
            ctx.translate(shadowPos.x, shadowPos.y + this.offsetY);
            ctx.globalAlpha = entity.alpha * heightFactor;
            
            // 타원형 그림자
            ctx.beginPath();
            ctx.ellipse(0, 0, radius, radius * 0.5, 0, 0, Math.PI * 2);
            
            // 그라디언트로 부드러운 그림자
            const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
            gradient.addColorStop(0, this.color);
            gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
            
            ctx.fillStyle = gradient;
            ctx.fill();
            
            ctx.restore();
        }
    }

    /**
     * 체력바 UI 컴포넌트
     */
    class HealthBarComponent {
        constructor(options = {}) {
            this.entity = null;
            
            this.maxHealth = options.maxHealth || 100;
            this.currentHealth = options.currentHealth || 100;
            
            this.width = options.width || 40;
            this.height = options.height || 6;
            this.offsetY = options.offsetY || -50;
            
            this.backgroundColor = options.backgroundColor || '#333';
            this.fillColor = options.fillColor || '#00ff00';
            this.lowHealthColor = options.lowHealthColor || '#ff0000';
            this.borderColor = options.borderColor || '#000';
            
            this.showWhenFull = options.showWhenFull || false;
            this.animateChange = options.animateChange || true;
            
            this.displayHealth = this.currentHealth;
        }

        update(deltaTime) {
            // 부드러운 체력바 변화
            if (this.animateChange) {
                this.displayHealth = Utils.lerp(this.displayHealth, this.currentHealth, 0.1);
            } else {
                this.displayHealth = this.currentHealth;
            }
        }

        render(ctx, camera, projection) {
            const entity = this.entity;
            
            // 체력이 가득 찼을 때 숨기기
            if (!this.showWhenFull && this.currentHealth >= this.maxHealth) {
                return;
            }
            
            const screenPos = entity.getScreenPosition(camera, projection);
            
            const x = screenPos.x - this.width / 2;
            const y = screenPos.y + this.offsetY;
            
            const healthPercent = this.displayHealth / this.maxHealth;
            const fillWidth = this.width * healthPercent;
            
            ctx.save();
            ctx.globalAlpha = entity.alpha;
            
            // 배경
            ctx.fillStyle = this.backgroundColor;
            ctx.fillRect(x, y, this.width, this.height);
            
            // 체력 바
            const fillColor = healthPercent < 0.3 ? this.lowHealthColor : this.fillColor;
            ctx.fillStyle = fillColor;
            ctx.fillRect(x, y, fillWidth, this.height);
            
            // 테두리
            ctx.strokeStyle = this.borderColor;
            ctx.lineWidth = 1;
            ctx.strokeRect(x, y, this.width, this.height);
            
            ctx.restore();
        }

        /**
         * 체력 설정
         */
        setHealth(health) {
            this.currentHealth = Utils.clamp(health, 0, this.maxHealth);
        }

        /**
         * 데미지 적용
         */
        damage(amount) {
            this.setHealth(this.currentHealth - amount);
        }

        /**
         * 힐 적용
         */
        heal(amount) {
            this.setHealth(this.currentHealth + amount);
        }

        /**
         * 체력 비율 가져오기
         */
        getHealthPercent() {
            return this.currentHealth / this.maxHealth;
        }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // 특수 효과
    // ═══════════════════════════════════════════════════════════════════════════

    /**
     * 포스트 프로세싱 효과
     */
    class PostProcessing {
        constructor(ctx) {
            this.ctx = ctx;
            
            // 효과 캔버스
            this.effectCanvas = document.createElement('canvas');
            this.effectCtx = this.effectCanvas.getContext('2d');
        }

        setSize(width, height) {
            this.effectCanvas.width = width;
            this.effectCanvas.height = height;
        }

        /**
         * 비네트 효과
         */
        applyVignette(intensity = 0.5) {
            const ctx = this.ctx;
            const width = ctx.canvas.width;
            const height = ctx.canvas.height;
            
            const gradient = ctx.createRadialGradient(
                width / 2, height / 2, 0,
                width / 2, height / 2, Math.max(width, height) / 1.5
            );
            
            gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
            gradient.addColorStop(1, `rgba(0, 0, 0, ${intensity})`);
            
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, width, height);
        }

        /**
         * 스캔라인 효과
         */
        applyScanlines(opacity = 0.1, lineHeight = 2) {
            const ctx = this.ctx;
            const width = ctx.canvas.width;
            const height = ctx.canvas.height;
            
            ctx.fillStyle = `rgba(0, 0, 0, ${opacity})`;
            
            for (let y = 0; y < height; y += lineHeight * 2) {
                ctx.fillRect(0, y, width, lineHeight);
            }
        }

        /**
         * 크로매틱 어버레이션 (색수차)
         */
        applyChromaticAberration(offset = 2) {
            const ctx = this.ctx;
            const width = ctx.canvas.width;
            const height = ctx.canvas.height;
            
            // 현재 이미지 저장
            const imageData = ctx.getImageData(0, 0, width, height);
            const data = imageData.data;
            
            // 효과 캔버스에 복사
            this.effectCtx.putImageData(imageData, 0, 0);
            
            // 빨간색 채널 오프셋
            ctx.globalCompositeOperation = 'screen';
            ctx.drawImage(this.effectCanvas, -offset, 0);
            
            // 파란색 채널 오프셋
            ctx.drawImage(this.effectCanvas, offset, 0);
            
            ctx.globalCompositeOperation = 'source-over';
        }

        /**
         * 블룸 효과 (간단한 버전)
         */
        applyBloom(threshold = 200, intensity = 0.5, blur = 10) {
            const ctx = this.ctx;
            const width = ctx.canvas.width;
            const height = ctx.canvas.height;
            
            // 원본 이미지 가져오기
            const imageData = ctx.getImageData(0, 0, width, height);
            
            // 효과 캔버스 설정
            this.setSize(width, height);
            this.effectCtx.putImageData(imageData, 0, 0);
            
            // 밝은 부분만 추출
            const brightData = this.effectCtx.getImageData(0, 0, width, height);
            const data = brightData.data;
            
            for (let i = 0; i < data.length; i += 4) {
                const brightness = (data[i] + data[i + 1] + data[i + 2]) / 3;
                if (brightness < threshold) {
                    data[i] = 0;
                    data[i + 1] = 0;
                    data[i + 2] = 0;
                }
            }
            
            this.effectCtx.putImageData(brightData, 0, 0);
            
            // 블러 적용 (CSS 필터 사용)
            this.effectCtx.filter = `blur(${blur}px)`;
            this.effectCtx.drawImage(this.effectCanvas, 0, 0);
            this.effectCtx.filter = 'none';
            
            // 원본에 합성
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = intensity;
            ctx.drawImage(this.effectCanvas, 0, 0);
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }

        /**
         * 픽셀레이션 효과
         */
        applyPixelation(pixelSize = 4) {
            const ctx = this.ctx;
            const width = ctx.canvas.width;
            const height = ctx.canvas.height;
            
            // 작게 그린 후 확대
            this.setSize(width, height);
            
            const smallWidth = Math.floor(width / pixelSize);
            const smallHeight = Math.floor(height / pixelSize);
            
            // 작은 크기로 그리기
            ctx.imageSmoothingEnabled = false;
            this.effectCtx.drawImage(
                ctx.canvas,
                0, 0, width, height,
                0, 0, smallWidth, smallHeight
            );
            
            // 원본 크기로 확대
            ctx.clearRect(0, 0, width, height);
            ctx.drawImage(
                this.effectCanvas,
                0, 0, smallWidth, smallHeight,
                0, 0, width, height
            );
            
            ctx.imageSmoothingEnabled = true;
        }
    }

    /**
     * 화면 전환 효과
     */
    class Transition {
        constructor(ctx) {
            this.ctx = ctx;
            this.active = false;
            this.progress = 0;
            this.duration = 1;
            this.type = 'fade';
            this.direction = 'in';
            this.onComplete = null;
        }

        /**
         * 페이드 인
         */
        fadeIn(duration = 1, onComplete = null) {
            this.start('fade', 'in', duration, onComplete);
        }

        /**
         * 페이드 아웃
         */
        fadeOut(duration = 1, onComplete = null) {
            this.start('fade', 'out', duration, onComplete);
        }

        /**
         * 와이프 전환
         */
        wipe(direction = 'left', duration = 1, onComplete = null) {
            this.type = 'wipe';
            this.wipeDirection = direction;
            this.start('wipe', 'out', duration, onComplete);
        }

        /**
         * 원형 전환
         */
        circle(direction = 'in', duration = 1, onComplete = null) {
            this.start('circle', direction, duration, onComplete);
        }

        start(type, direction, duration, onComplete) {
            this.type = type;
            this.direction = direction;
            this.duration = duration;
            this.onComplete = onComplete;
            this.progress = 0;
            this.active = true;
        }

        update(deltaTime) {
            if (!this.active) return;
            
            this.progress += deltaTime / this.duration;
            
            if (this.progress >= 1) {
                this.progress = 1;
                this.active = false;
                if (this.onComplete) {
                    this.onComplete();
                }
            }
        }

        render() {
            if (!this.active && this.progress === 0) return;
            
            const ctx = this.ctx;
            const width = ctx.canvas.width;
            const height = ctx.canvas.height;
            
            let alpha = this.progress;
            if (this.direction === 'in') {
                alpha = 1 - this.progress;
            }
            
            switch (this.type) {
                case 'fade':
                    ctx.fillStyle = `rgba(0, 0, 0, ${alpha})`;
                    ctx.fillRect(0, 0, width, height);
                    break;
                    
                case 'wipe':
                    ctx.fillStyle = '#000';
                    switch (this.wipeDirection) {
                        case 'left':
                            ctx.fillRect(0, 0, width * alpha, height);
                            break;
                        case 'right':
                            ctx.fillRect(width * (1 - alpha), 0, width * alpha, height);
                            break;
                        case 'up':
                            ctx.fillRect(0, 0, width, height * alpha);
                            break;
                        case 'down':
                            ctx.fillRect(0, height * (1 - alpha), width, height * alpha);
                            break;
                    }
                    break;
                    
                case 'circle':
                    const maxRadius = Math.sqrt(width * width + height * height) / 2;
                    const radius = maxRadius * (this.direction === 'out' ? 1 - alpha : alpha);
                    
                    ctx.save();
                    ctx.fillStyle = '#000';
                    ctx.fillRect(0, 0, width, height);
                    ctx.globalCompositeOperation = 'destination-out';
                    ctx.beginPath();
                    ctx.arc(width / 2, height / 2, radius, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.restore();
                    break;
            }
        }

        /**
         * 전환 완료 여부
         */
        isComplete() {
            return !this.active && this.progress >= 1;
        }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // 경로 찾기 (A* 알고리즘)
    // ═══════════════════════════════════════════════════════════════════════════

    /**
     * 그리드 기반 경로 찾기
     */
    class Pathfinder {
        constructor(width, height) {
            this.width = width;
            this.height = height;
            
            // 장애물 그리드
            this.grid = [];
            for (let y = 0; y < height; y++) {
                this.grid[y] = [];
                for (let x = 0; x < width; x++) {
                    this.grid[y][x] = 0; // 0 = 이동 가능
                }
            }
            
            // 대각선 이동 허용
            this.allowDiagonal = true;
            this.diagonalCost = Math.SQRT2;
        }

        /**
         * 장애물 설정
         */
        setObstacle(x, y, blocked = true) {
            if (this._isValid(x, y)) {
                this.grid[y][x] = blocked ? 1 : 0;
            }
        }

        /**
         * 맵 데이터로 장애물 설정
         */
        setFromTilemap(tilemap, layer = 0) {
            for (let y = 0; y < this.height && y < tilemap.height; y++) {
                for (let x = 0; x < this.width && x < tilemap.width; x++) {
                    const tileId = tilemap.getTile(x, y, layer);
                    if (tileId > 0) {
                        const def = tilemap.getTileDefinition(tileId);
                        if (def && def.solid) {
                            this.grid[y][x] = 1;
                        }
                    }
                }
            }
        }

        _isValid(x, y) {
            return x >= 0 && x < this.width && y >= 0 && y < this.height;
        }

        _isWalkable(x, y) {
            return this._isValid(x, y) && this.grid[y][x] === 0;
        }

        /**
         * A* 경로 찾기
         */
        findPath(startX, startY, endX, endY) {
            startX = Math.floor(startX);
            startY = Math.floor(startY);
            endX = Math.floor(endX);
            endY = Math.floor(endY);
            
            if (!this._isWalkable(startX, startY) || !this._isWalkable(endX, endY)) {
                return null;
            }
            
            const openSet = new Map();
            const closedSet = new Set();
            const cameFrom = new Map();
            const gScore = new Map();
            const fScore = new Map();
            
            const startKey = `${startX},${startY}`;
            const endKey = `${endX},${endY}`;
            
            gScore.set(startKey, 0);
            fScore.set(startKey, this._heuristic(startX, startY, endX, endY));
            openSet.set(startKey, { x: startX, y: startY });
            
            while (openSet.size > 0) {
                // 가장 낮은 fScore를 가진 노드 찾기
                let currentKey = null;
                let lowestF = Infinity;
                
                for (const [key, node] of openSet) {
                    const f = fScore.get(key) || Infinity;
                    if (f < lowestF) {
                        lowestF = f;
                        currentKey = key;
                    }
                }
                
                const current = openSet.get(currentKey);
                
                // 목적지 도달
                if (currentKey === endKey) {
                    return this._reconstructPath(cameFrom, currentKey);
                }
                
                openSet.delete(currentKey);
                closedSet.add(currentKey);
                
                // 이웃 노드 탐색
                const neighbors = this._getNeighbors(current.x, current.y);
                
                for (const neighbor of neighbors) {
                    const neighborKey = `${neighbor.x},${neighbor.y}`;
                    
                    if (closedSet.has(neighborKey)) continue;
                    
                    const tentativeG = (gScore.get(currentKey) || 0) + neighbor.cost;
                    
                    if (!openSet.has(neighborKey)) {
                        openSet.set(neighborKey, neighbor);
                    } else if (tentativeG >= (gScore.get(neighborKey) || Infinity)) {
                        continue;
                    }
                    
                    cameFrom.set(neighborKey, currentKey);
                    gScore.set(neighborKey, tentativeG);
                    fScore.set(neighborKey, tentativeG + this._heuristic(
                        neighbor.x, neighbor.y, endX, endY
                    ));
                }
            }
            
            return null; // 경로 없음
        }

        _heuristic(x1, y1, x2, y2) {
            // 맨해튼 거리 (대각선 허용 시 대각 거리 사용)
            if (this.allowDiagonal) {
                const dx = Math.abs(x2 - x1);
                const dy = Math.abs(y2 - y1);
                return Math.max(dx, dy) + (this.diagonalCost - 1) * Math.min(dx, dy);
            }
            return Math.abs(x2 - x1) + Math.abs(y2 - y1);
        }

        _getNeighbors(x, y) {
            const neighbors = [];
            
            // 4방향
            const directions = [
                { dx: 0, dy: -1, cost: 1 },  // 위
                { dx: 1, dy: 0, cost: 1 },   // 오른쪽
                { dx: 0, dy: 1, cost: 1 },   // 아래
                { dx: -1, dy: 0, cost: 1 }   // 왼쪽
            ];
            
            // 대각선
            if (this.allowDiagonal) {
                directions.push(
                    { dx: 1, dy: -1, cost: this.diagonalCost },  // 우상
                    { dx: 1, dy: 1, cost: this.diagonalCost },   // 우하
                    { dx: -1, dy: 1, cost: this.diagonalCost },  // 좌하
                    { dx: -1, dy: -1, cost: this.diagonalCost }  // 좌상
                );
            }
            
            for (const dir of directions) {
                const nx = x + dir.dx;
                const ny = y + dir.dy;
                
                if (this._isWalkable(nx, ny)) {
                    // 대각선 이동 시 양쪽이 막혀있으면 이동 불가
                    if (dir.dx !== 0 && dir.dy !== 0) {
                        if (!this._isWalkable(x + dir.dx, y) || !this._isWalkable(x, y + dir.dy)) {
                            continue;
                        }
                    }
                    
                    neighbors.push({ x: nx, y: ny, cost: dir.cost });
                }
            }
            
            return neighbors;
        }

        _reconstructPath(cameFrom, currentKey) {
            const path = [];
            
            while (currentKey) {
                const [x, y] = currentKey.split(',').map(Number);
                path.unshift({ x, y });
                currentKey = cameFrom.get(currentKey);
            }
            
            return path;
        }

        /**
         * 경로를 부드럽게 만들기
         */
        smoothPath(path) {
            if (!path || path.length < 3) return path;
            
            const smoothed = [path[0]];
            
            let current = 0;
            
            while (current < path.length - 1) {
                let furthest = current + 1;
                
                // 가장 먼 직선 도달 가능한 지점 찾기
                for (let i = path.length - 1; i > current + 1; i--) {
                    if (this._hasLineOfSight(path[current], path[i])) {
                        furthest = i;
                        break;
                    }
                }
                
                smoothed.push(path[furthest]);
                current = furthest;
            }
            
            return smoothed;
        }

        _hasLineOfSight(start, end) {
            // 브레젠험 직선 알고리즘으로 시야 확인
            let x0 = start.x;
            let y0 = start.y;
            const x1 = end.x;
            const y1 = end.y;
            
            const dx = Math.abs(x1 - x0);
            const dy = Math.abs(y1 - y0);
            const sx = x0 < x1 ? 1 : -1;
            const sy = y0 < y1 ? 1 : -1;
            let err = dx - dy;
            
            while (true) {
                if (!this._isWalkable(x0, y0)) {
                    return false;
                }
                
                if (x0 === x1 && y0 === y1) {
                    return true;
                }
                
                const e2 = 2 * err;
                
                if (e2 > -dy) {
                    err -= dy;
                    x0 += sx;
                }
                
                if (e2 < dx) {
                    err += dx;
                    y0 += sy;
                }
            }
        }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // 공개 API
    // ═══════════════════════════════════════════════════════════════════════════

    const Isometric25D = {
        // 코어
        Engine: IsometricEngine,
        Scene,
        Entity,
        
        // 수학
        Vector2,
        Vector3,
        Utils,
        
        // 투영 및 카메라
        IsometricProjection,
        Camera,
        
        // 컴포넌트
        SpriteComponent,
        AnimationComponent,
        PhysicsComponent,
        IsoCubeRenderer,
        BillboardSprite,
        ShadowComponent,
        HealthBarComponent,
        
        // 조명
        LightingSystem,
        Light,
        PointLight,
        DirectionalLight,
        AmbientLight,
        
        // 파티클
        Particle,
        ParticleEmitter,
        
        // 타일맵
        IsometricTilemap,
        
        // 입력
        InputManager,
        
        // 오디오
        AudioManager,
        
        // 애니메이션
        Tween,
        TweenManager,
        
        // 효과
        PostProcessing,
        Transition,
        
        // 경로 찾기
        Pathfinder,
        
        // 버전
        VERSION: '1.0.0'
    };

    // 전역 또는 모듈로 내보내기
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = Isometric25D;
    } else {
        global.Isometric25D = Isometric25D;
    }

})(typeof window !== 'undefined' ? window : this);


// ═══════════════════════════════════════════════════════════════════════════════
// 데모/사용 예제
// ═══════════════════════════════════════════════════════════════════════════════

/*
// 엔진 생성
const engine = new Isometric25D.Engine({
    width: 1280,
    height: 720,
    backgroundColor: '#1a1a2e',
    showDebug: true,
    autoResize: true
});

// DOM에 추가
engine.appendTo('#game-container');

// 씬 생성
const mainScene = new Isometric25D.Scene('main');

// 타일맵 설정
const tilemap = new Isometric25D.IsometricTilemap({
    width: 20,
    height: 20,
    layers: 2,
    tileWidth: 64,
    tileHeight: 32
});

// 타일 정의
tilemap.defineTile(1, { color: '#4a9eff', solid: false, height: 1 });
tilemap.defineTile(2, { color: '#2d8a4e', solid: false, height: 1 });
tilemap.defineTile(3, { color: '#8a4a2d', solid: true, height: 2 });

// 바닥 채우기
for (let y = 0; y < 20; y++) {
    for (let x = 0; x < 20; x++) {
        tilemap.setTile(x, y, 0, (x + y) % 2 === 0 ? 1 : 2);
    }
}

// 장애물 추가
tilemap.setTile(5, 5, 1, 3);
tilemap.setTile(6, 5, 1, 3);
tilemap.setTile(7, 5, 1, 3);

mainScene.tilemap = tilemap;

// 플레이어 엔티티
const player = new Isometric25D.Entity({
    x: 5,
    y: 5,
    z: 0
});

// 큐브 렌더러 추가
player.addComponent('renderer', new Isometric25D.IsoCubeRenderer({
    width: 24,
    height: 24,
    depth: 40,
    topColor: '#ff6b6b',
    leftColor: '#c94b4b',
    rightColor: '#a03a3a',
    strokeColor: '#000'
}));

// 물리 추가
player.addComponent('physics', new Isometric25D.PhysicsComponent({
    mass: 1,
    friction: 0.2,
    bounce: 0.3,
    gravity: 980
}));

// 그림자 추가
player.addComponent('shadow', new Isometric25D.ShadowComponent({
    radius: 15
}));

// 체력바 추가
player.addComponent('health', new Isometric25D.HealthBarComponent({
    maxHealth: 100,
    offsetY: -60
}));

mainScene.addEntity(player);

// 조명 추가
mainScene.lightingSystem.ambientLight.intensity = 0.3;

const sunLight = new Isometric25D.DirectionalLight({
    intensity: 0.7,
    color: { r: 255, g: 240, b: 200 }
});
mainScene.lightingSystem.addLight(sunLight);

const playerLight = new Isometric25D.PointLight({
    x: 5, y: 5, z: 50,
    radius: 150,
    intensity: 0.5,
    color: { r: 255, g: 200, b: 100 }
});
mainScene.lightingSystem.addLight(playerLight);

// 파티클 이미터 (불꽃 효과)
const fireEmitter = new Isometric25D.ParticleEmitter({
    x: 10,
    y: 10,
    z: 0,
    emissionRate: 30,
    minLife: 0.5,
    maxLife: 1.5,
    minSpeed: 20,
    maxSpeed: 50,
    minSize: 3,
    maxSize: 8,
    startColor: { r: 255, g: 200, b: 50 },
    endColor: { r: 255, g: 50, b: 0 },
    gravity: -50,
    blendMode: 'lighter'
});
mainScene.addParticleEmitter(fireEmitter);

// 카메라가 플레이어 따라가기
mainScene.camera.follow(player, new Isometric25D.Vector3(0, 0, 0));
mainScene.camera.setZoom(1.5);

// 업데이트 콜백
mainScene.onUpdate = (deltaTime) => {
    const physics = player.getComponent('physics');
    const speed = 200;
    
    // 입력 처리
    if (engine.input.isKeyDown('KeyW') || engine.input.isKeyDown('ArrowUp')) {
        physics.applyForce(-speed, -speed);
    }
    if (engine.input.isKeyDown('KeyS') || engine.input.isKeyDown('ArrowDown')) {
        physics.applyForce(speed, speed);
    }
    if (engine.input.isKeyDown('KeyA') || engine.input.isKeyDown('ArrowLeft')) {
        physics.applyForce(-speed, speed);
    }
    if (engine.input.isKeyDown('KeyD') || engine.input.isKeyDown('ArrowRight')) {
        physics.applyForce(speed, -speed);
    }
    
    // 점프
    if (engine.input.isKeyJustPressed('Space')) {
        physics.jump(400);
    }
    
    // 조명이 플레이어 따라가기
    playerLight.position.x = player.position.x;
    playerLight.position.y = player.position.y;
    playerLight.position.z = player.position.z + 50;
    
    // 마우스 휠로 줌
    const wheel = engine.input.getMouseWheel();
    if (wheel !== 0) {
        mainScene.camera.zoomBy(-wheel * 0.001);
    }
};

// 씬 등록 및 전환
engine.addScene('main', mainScene);
engine.switchScene('main');

// 시작
engine.start();

// 오디오 초기화 (사용자 인터랙션 후)
document.addEventListener('click', () => {
    engine.audio.init();
}, { once: true });
*/
