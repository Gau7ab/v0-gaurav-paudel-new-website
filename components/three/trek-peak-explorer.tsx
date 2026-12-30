"use client"

import { useEffect, useRef, useState } from "react"
import * as THREE from "three"
import { useTheme } from "next-themes"
import { Mountain, MapPin, Clock, MoveHorizontal, Satellite, Layers } from "lucide-react"
import {
  formatCoords,
  latLngToUV,
  loadNepalDem,
  matchPeakAnchor,
  metersToWorldY,
  NEPAL_REGIONS,
  sampleDemMeters,
  type NepalRegionId,
} from "@/lib/himalayan-terrain"

export interface ExplorerTrek {
  name: string
  image: string
  image_url?: string
  description: string
  elevation: string
  altitude?: string
  location?: string
  duration?: string
  difficulty?: string
}

interface TrekPeakExplorerProps {
  treks: ExplorerTrek[]
  defaultMode?: "satellite" | "topo"
  onSelectTrekModal?: (trek: ExplorerTrek) => void
}

const DIORAMA_VERTEX = /* glsl */ `
  attribute float aMeters;
  varying vec3 vNormal;
  varying vec2 vUv;
  varying float vMeters;

  void main() {
    vNormal = normalize(mat3(modelMatrix) * normal);
    vUv = uv;
    vMeters = aMeters;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const DIORAMA_FRAGMENT = /* glsl */ `
  precision highp float;

  uniform sampler2D uSatMap;
  uniform float uHasSat;
  uniform float uSatMix;
  uniform float uLightMix;
  uniform vec3 uGold;

  varying vec3 vNormal;
  varying vec2 vUv;
  varying float vMeters;

  float contourLine(float meters, float stepMeters, float thickness) {
    float scaled = meters / stepMeters;
    float grid = abs(fract(scaled - 0.5) - 0.5) / max(fwidth(scaled), 0.0001);
    return 1.0 - smoothstep(thickness * 0.45, thickness, grid);
  }

  void main() {
    vec3 N = normalize(vNormal);
    vec3 L = normalize(vec3(0.58, 0.78, 0.40));
    float ndotl = max(dot(N, L), 0.0);

    // 1. Topographic Architectural Relief shading (real meter elevation bands)
    float elevNorm = smoothstep(1400.0, 5200.0, vMeters);
    float snowMask = smoothstep(4650.0, 6200.0, vMeters) * smoothstep(0.35, 0.85, N.y);

    vec3 darkBase = mix(vec3(0.055, 0.125, 0.205), vec3(0.135, 0.235, 0.345), elevNorm);
    darkBase *= (0.45 + 0.65 * ndotl);
    darkBase = mix(darkBase, vec3(0.84, 0.90, 0.96), snowMask * 0.55);

    vec3 lightBase = mix(vec3(0.935, 0.905, 0.855), vec3(0.845, 0.795, 0.725), elevNorm);
    lightBase *= (0.76 + 0.26 * ndotl);
    lightBase = mix(lightBase, vec3(0.992, 0.986, 0.972), snowMask * 0.68);

    vec3 topoCol = mix(darkBase, lightBase, uLightMix);

    float minorC = contourLine(vMeters, 250.0, 1.0);
    float majorC = contourLine(vMeters, 1000.0, 1.45);
    vec3 minorTint = mix(vec3(0.32, 0.48, 0.62), vec3(0.55, 0.48, 0.40), uLightMix);
    topoCol = mix(topoCol, minorTint, minorC * 0.28);
    topoCol = mix(topoCol, uGold, majorC * 0.68);

    // 2. Bright, sunlit Esri Satellite Imagery draped over real SRTM DEM
    vec3 satSample = texture2D(uSatMap, vUv).rgb;
    vec3 satLifted = pow(max(satSample, vec3(0.0)), vec3(0.76));
    float hemi = N.y * 0.5 + 0.5;
    vec3 satShaded = satLifted * (1.02 + 0.34 * ndotl + 0.10 * hemi);
    satShaded = min(satShaded, vec3(1.14));
    // Subtle 1,000m golden index lines over satellite for cartographic clarity
    satShaded = mix(satShaded, uGold, majorC * 0.22);

    vec3 finalCol = mix(topoCol, satShaded, uSatMix * uHasSat);
    gl_FragColor = vec4(finalCol, 1.0);
  }
`

export function TrekPeakExplorer({
  treks,
  defaultMode = "satellite",
  onSelectTrekModal,
}: TrekPeakExplorerProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const { resolvedTheme } = useTheme()
  const themeRef = useRef<"dark" | "light">("dark")

  const [selectedIndex, setSelectedIndex] = useState(0)
  const [viewMode, setViewMode] = useState<"satellite" | "topo">(defaultMode)
  const [loadingRegion, setLoadingRegion] = useState(true)

  const selectedIndexRef = useRef(0)
  const viewModeRef = useRef<"satellite" | "topo">(defaultMode)

  useEffect(() => {
    setViewMode(defaultMode)
  }, [defaultMode])

  const mappedTreks = treks.map((trek, idx) => ({
    ...trek,
    anchor: matchPeakAnchor(trek.name, idx),
  }))

  const activeTrek = mappedTreks[selectedIndex] || mappedTreks[0]
  const activeRegionId: NepalRegionId = activeTrek?.anchor.demRegion || "annapurna"
  const activeRegionMeta = NEPAL_REGIONS[activeRegionId]

  useEffect(() => {
    themeRef.current = resolvedTheme === "light" ? "light" : "dark"
  }, [resolvedTheme])

  useEffect(() => {
    selectedIndexRef.current = selectedIndex
  }, [selectedIndex])

  useEffect(() => {
    viewModeRef.current = viewMode
  }, [viewMode])

  useEffect(() => {
    const container = mountRef.current
    if (!container || mappedTreks.length === 0) return

    let disposed = false
    let renderer: THREE.WebGLRenderer | null = null
    let scene: THREE.Scene | null = null
    let cleanupHandlers: (() => void) | null = null
    setLoadingRegion(true)

    loadNepalDem(activeRegionId)
      .then((dem) => {
        if (disposed || !container) return

        scene = new THREE.Scene()
        const camera = new THREE.PerspectiveCamera(
          38,
          container.clientWidth / Math.max(container.clientHeight, 1),
          0.1,
          70,
        )

        try {
          renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true,
            powerPreference: "high-performance",
          })
        } catch {
          return
        }

        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
        renderer.setSize(container.clientWidth, container.clientHeight)
        renderer.toneMapping = THREE.ACESFilmicToneMapping
        renderer.toneMappingExposure = 1.15
        renderer.domElement.style.display = "block"
        renderer.domElement.style.width = "100%"
        renderer.domElement.style.height = "100%"
        container.appendChild(renderer.domElement)

        // Build real SRTM geometry for the active Nepal region (Annapurna or Langtang)
        const size = 12
        const half = size * 0.5
        const segs = Math.min(128, dem.meta.gridSize - 1)
        const geo = new THREE.PlaneGeometry(size, size, segs, segs)
        geo.rotateX(-Math.PI / 2)

        const pos = geo.attributes.position as THREE.BufferAttribute
        const metersArr = new Float32Array(pos.count)
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i)
          const z = pos.getZ(i)
          const u = (x + half) / size
          const v = (z + half) / size
          const meters = sampleDemMeters(dem, u, v)
          metersArr[i] = meters
          pos.setY(i, metersToWorldY(meters, dem.meta, size, 1.55))
        }
        geo.setAttribute("aMeters", new THREE.BufferAttribute(metersArr, 1))
        geo.computeVertexNormals()

        // Placeholder 1x1 texture until satellite JPEG finishes decoding (~20ms)
        const placeholderTex = new THREE.DataTexture(new Uint8Array([30, 50, 70, 255]), 1, 1)
        placeholderTex.needsUpdate = true

        const uniforms = {
          uSatMap: { value: placeholderTex as THREE.Texture },
          uHasSat: { value: 0.0 },
          uSatMix: { value: viewModeRef.current === "satellite" ? 1.0 : 0.0 },
          uLightMix: { value: themeRef.current === "light" ? 1.0 : 0.0 },
          uGold: { value: new THREE.Color("#f5b348") },
        }

        const texLoader = new THREE.TextureLoader()
        texLoader.load(dem.meta.satelliteUrl, (tex) => {
          if (disposed) {
            tex.dispose()
            return
          }
          tex.colorSpace = THREE.SRGBColorSpace
          tex.anisotropy = Math.min(4, renderer?.capabilities.getMaxAnisotropy() || 1)
          uniforms.uSatMap.value = tex
          uniforms.uHasSat.value = 1.0
        })

        const terrainMat = new THREE.ShaderMaterial({
          vertexShader: DIORAMA_VERTEX,
          fragmentShader: DIORAMA_FRAGMENT,
          uniforms,
        })

        const group = new THREE.Group()
        const reliefMesh = new THREE.Mesh(geo, terrainMat)
        group.add(reliefMesh)

        // Clean solid plinth base under the real Nepal elevation block
        const baseGeo = new THREE.BoxGeometry(size, 0.36, size)
        const baseMat = new THREE.MeshBasicMaterial({
          color: themeRef.current === "light" ? 0xe5ddd0 : 0x0b1826,
        })
        const baseMesh = new THREE.Mesh(baseGeo, baseMat)
        baseMesh.position.y = -0.18
        group.add(baseMesh)

        // Plot ONLY treks whose real GPS lies inside this DEM region
        const pinMeshes: THREE.Mesh[] = []
        const pinCoordsByTrekIndex = new Map<number, THREE.Vector3>()
        const stemPositions: number[] = []
        const pinGeo = new THREE.SphereGeometry(0.16, 16, 16)

        mappedTreks.forEach((trek, idx) => {
          if (trek.anchor.demRegion !== activeRegionId) return
          const { u, v } = latLngToUV(trek.anchor.lat, trek.anchor.lng, dem.meta)
          const x = (u - 0.5) * size
          const z = (v - 0.5) * size
          const meters = sampleDemMeters(dem, u, v)
          const y = metersToWorldY(meters, dem.meta, size, 1.55)

          pinCoordsByTrekIndex.set(idx, new THREE.Vector3(x, y, z))
          stemPositions.push(x, y, z, x, y + 0.6, z)

          const mat = new THREE.MeshBasicMaterial({
            color: idx === selectedIndexRef.current ? 0xf5b348 : 0x4ac6e9,
          })
          const pin = new THREE.Mesh(pinGeo, mat)
          pin.position.set(x, y + 0.68, z)
          pin.userData = { index: idx }
          group.add(pin)
          pinMeshes.push(pin)
        })

        const stemGeo = new THREE.BufferGeometry()
        stemGeo.setAttribute("position", new THREE.Float32BufferAttribute(stemPositions, 3))
        const pinStemMat = new THREE.LineBasicMaterial({
          color: 0xf5b348,
          transparent: true,
          opacity: 0.85,
        })
        group.add(new THREE.LineSegments(stemGeo, pinStemMat))

        const ringGeo = new THREE.RingGeometry(0.24, 0.32, 32)
        ringGeo.rotateX(-Math.PI / 2)
        const ringMat = new THREE.MeshBasicMaterial({
          color: 0xf5b348,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.9,
        })
        const activeRing = new THREE.Mesh(ringGeo, ringMat)
        group.add(activeRing)

        scene.add(group)

        // Smooth pointer-drag orbit (wheel passes cleanly through to page scroll)
        let yaw = 0.42
        let targetYaw = 0.42
        let pitch = 0.62
        let targetPitch = 0.62
        const radius = 11.2
        let isDragging = false
        let movedDuringDrag = false
        let lastX = 0
        let lastY = 0
        let isVisible = true

        const raycaster = new THREE.Raycaster()
        const pointerNdc = new THREE.Vector2()
        const lookCurrent = new THREE.Vector3(0, 1.0, 0)
        const lookTarget = new THREE.Vector3(0, 1.0, 0)

        const onPointerDown = (e: PointerEvent) => {
          isDragging = true
          movedDuringDrag = false
          lastX = e.clientX
          lastY = e.clientY
          renderer?.domElement.setPointerCapture?.(e.pointerId)
        }

        const onPointerMove = (e: PointerEvent) => {
          if (!isDragging) return
          const dx = e.clientX - lastX
          const dy = e.clientY - lastY
          if (Math.abs(dx) + Math.abs(dy) > 4) movedDuringDrag = true
          lastX = e.clientX
          lastY = e.clientY
          targetYaw -= dx * 0.007
          targetPitch = Math.min(1.25, Math.max(0.28, targetPitch + dy * 0.005))
        }

        const onPointerUp = (e: PointerEvent) => {
          if (!movedDuringDrag && renderer) {
            const rect = renderer.domElement.getBoundingClientRect()
            pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
            pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
            raycaster.setFromCamera(pointerNdc, camera)
            const hits = raycaster.intersectObjects(pinMeshes, false)
            if (hits.length > 0) {
              const hitIdx = hits[0].object.userData.index
              if (typeof hitIdx === "number") {
                setSelectedIndex(hitIdx)
              }
            }
          }
          isDragging = false
        }

        const domEl = renderer.domElement
        domEl.addEventListener("pointerdown", onPointerDown)
        window.addEventListener("pointermove", onPointerMove)
        window.addEventListener("pointerup", onPointerUp)

        const observer = new IntersectionObserver(
          ([entry]) => {
            isVisible = entry.isIntersecting
          },
          { threshold: 0.05 },
        )
        observer.observe(container)

        const handleResize = () => {
          if (!container || !renderer) return
          const w = Math.max(container.clientWidth, 1)
          const h = Math.max(container.clientHeight, 1)
          camera.aspect = w / h
          camera.updateProjectionMatrix()
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
          renderer.setSize(w, h)
        }
        const resizeObserver = new ResizeObserver(() => handleResize())
        resizeObserver.observe(container)
        handleResize()
        window.addEventListener("resize", handleResize)

        cleanupHandlers = () => {
          observer.disconnect()
          resizeObserver.disconnect()
          window.removeEventListener("resize", handleResize)
          window.removeEventListener("pointermove", onPointerMove)
          window.removeEventListener("pointerup", onPointerUp)
          domEl.removeEventListener("pointerdown", onPointerDown)
          placeholderTex.dispose()
          if (uniforms.uSatMap.value && uniforms.uSatMap.value !== placeholderTex) {
            uniforms.uSatMap.value.dispose()
          }
        }

        const clock = new THREE.Clock()
        setLoadingRegion(false)

        const activeRenderer = renderer
        const activeScene = scene

        activeRenderer.setAnimationLoop(() => {
          if (!isVisible || document.hidden) return
          const dt = Math.min(clock.getDelta(), 0.05)
          const damp = 1 - Math.exp(-6 * dt)

          const desiredLight = themeRef.current === "light" ? 1.0 : 0.0
          uniforms.uLightMix.value += (desiredLight - uniforms.uLightMix.value) * damp
          const desiredSat = viewModeRef.current === "satellite" ? 1.0 : 0.0
          uniforms.uSatMix.value +=
            (desiredSat - uniforms.uSatMix.value) * (1 - Math.exp(-12 * dt))
          baseMat.color.setHex(themeRef.current === "light" ? 0xe5ddd0 : 0x0b1826)

          const activePos =
            pinCoordsByTrekIndex.get(selectedIndexRef.current) ||
            pinCoordsByTrekIndex.values().next().value ||
            new THREE.Vector3(0, 1.2, 0)

          lookTarget.set(activePos.x * 0.45, activePos.y * 0.5 + 0.4, activePos.z * 0.45)
          lookCurrent.lerp(lookTarget, damp)

          const pulse = 1 + Math.sin(clock.elapsedTime * 2.8) * 0.14
          activeRing.position.set(activePos.x, activePos.y + 0.68, activePos.z)
          activeRing.scale.setScalar(pulse)

          pinMeshes.forEach((pin) => {
            const mat = pin.material as THREE.MeshBasicMaterial
            const isSel = pin.userData.index === selectedIndexRef.current
            mat.color.setHex(isSel ? 0xf5b348 : 0x4ac6e9)
            const s = isSel ? 1.35 : 0.85
            pin.scale.lerp(new THREE.Vector3(s, s, s), damp)
          })

          if (!isDragging) {
            targetYaw += dt * 0.06
          }
          yaw += (targetYaw - yaw) * damp
          pitch += (targetPitch - pitch) * damp

          camera.position.set(
            lookCurrent.x + Math.sin(yaw) * Math.cos(pitch) * radius,
            lookCurrent.y + Math.sin(pitch) * radius,
            lookCurrent.z + Math.cos(yaw) * Math.cos(pitch) * radius,
          )
          camera.lookAt(lookCurrent)
          activeRenderer.render(activeScene, camera)
        })
      })
      .catch((err) => {
        console.error("Failed to load DEM for explorer:", err)
        setLoadingRegion(false)
      })

    return () => {
      disposed = true
      cleanupHandlers?.()
      if (renderer) {
        renderer.setAnimationLoop(null)
        if (scene) {
          scene.traverse((obj) => {
            const mesh = obj as THREE.Mesh
            if (mesh.geometry) mesh.geometry.dispose()
            if (mesh.material) {
              const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
              mats.forEach((m) => m.dispose())
            }
          })
        }
        renderer.dispose()
        renderer.forceContextLoss?.()
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement)
        }
      }
    }
  }, [activeRegionId, mappedTreks.length])

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* LEFT: Real Nepal SRTM + Satellite 3D Diorama */}
      <div className="lg:col-span-7 relative rounded-3xl border border-border bg-card/80 backdrop-blur-md overflow-hidden min-h-[400px] sm:min-h-[470px] flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-border/70 text-xs">
          <div>
            <span className="font-semibold text-foreground">{activeRegionMeta.name}</span>
            <span className="hidden sm:inline text-muted-foreground ml-2 font-mono text-[11px]">
              {activeTrek ? formatCoords(activeTrek.anchor.lat, activeTrek.anchor.lng) : ""}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Satellite / Topographic Layer Switcher */}
            <div className="inline-flex items-center rounded-full border border-border bg-background/80 p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setViewMode("satellite")}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                  viewMode === "satellite"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Satellite className="h-3 w-3" />
                Satellite
              </button>
              <button
                type="button"
                onClick={() => setViewMode("topo")}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                  viewMode === "topo"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Layers className="h-3 w-3" />
                Topo
              </button>
            </div>

            <span className="hidden md:inline-flex items-center gap-1 text-[11px] text-muted-foreground">
              <MoveHorizontal className="h-3.5 w-3.5 text-primary" />
              Drag
            </span>
          </div>
        </div>

        <div
          ref={mountRef}
          className="relative flex-1 min-h-[340px] sm:min-h-[380px] w-full cursor-grab active:cursor-grabbing select-none"
        >
          {loadingRegion && (
            <div className="absolute inset-0 flex items-center justify-center text-xs text-muted-foreground">
              Loading satellite terrain...
            </div>
          )}
        </div>

        {/* Peak Selector + Attribution */}
        <div className="px-4 py-3 border-t border-border/70 bg-background/65 backdrop-blur-sm space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {mappedTreks.map((trek, idx) => (
              <button
                key={trek.name}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  idx === selectedIndex
                    ? "bg-primary text-primary-foreground"
                    : "bg-card border border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {trek.name}
              </button>
            ))}
          </div>
          <p className="text-[10px] font-mono text-muted-foreground/75">
            Real elevation: SRTM / Copernicus DEM ({Math.round(activeRegionMeta.minMeters)}m–
            {Math.round(activeRegionMeta.maxMeters)}m) · Imagery: Esri World Imagery
          </p>
        </div>
      </div>

      {/* RIGHT: Active Trek Details & Expedition Photo */}
      {activeTrek && (
        <div className="lg:col-span-5 rounded-3xl border border-border bg-card/85 backdrop-blur-md overflow-hidden flex flex-col">
          <div className="relative h-56 sm:h-64 w-full overflow-hidden bg-muted">
            <img
              src={activeTrek.image || activeTrek.image_url || "/placeholder.svg"}
              alt={activeTrek.name}
              className="h-full w-full object-cover object-[center_28%] transition-all duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a1626]/85 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-primary-foreground mb-1.5">
                  <Mountain className="h-3 w-3" />
                  {activeTrek.elevation || activeTrek.altitude}
                </span>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-white leading-tight">
                  {activeTrek.name}
                </h3>
              </div>
            </div>
          </div>

          <div className="p-6 flex flex-1 flex-col">
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-5">
              {activeTrek.description}
            </p>

            <div className="grid grid-cols-2 gap-3 text-xs text-muted-foreground mb-6 pt-4 border-t border-border/70">
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
                <span>{activeTrek.location || activeTrek.anchor.region}</span>
              </div>
              {activeTrek.duration && (
                <div className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 text-secondary shrink-0" />
                  <span>{activeTrek.duration}</span>
                </div>
              )}
              <div className="col-span-2 font-mono text-[11px] text-muted-foreground/80">
                GPS: {formatCoords(activeTrek.anchor.lat, activeTrek.anchor.lng)}
              </div>
            </div>

            {onSelectTrekModal && (
              <button
                type="button"
                onClick={() => onSelectTrekModal(activeTrek)}
                className="mt-auto w-full rounded-full border border-border bg-background hover:border-primary hover:text-primary py-2.5 text-xs font-semibold text-foreground transition-colors cursor-pointer"
              >
                Open Full Expedition Notes
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
