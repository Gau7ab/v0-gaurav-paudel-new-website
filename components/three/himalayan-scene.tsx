"use client"

import { useEffect, useRef, useState } from "react"
import * as THREE from "three"
import { useTheme } from "next-themes"
import {
  formatCoords,
  loadNepalDem,
  metersToWorldY,
  sampleDemMeters,
  type LoadedDem,
} from "@/lib/himalayan-terrain"

const TERRAIN_VERTEX = /* glsl */ `
  attribute float aMeters;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec2 vUv;
  varying float vMeters;

  void main() {
    vNormal = normalize(mat3(modelMatrix) * normal);
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vUv = uv;
    vMeters = aMeters;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

const TERRAIN_FRAGMENT = /* glsl */ `
  precision highp float;

  uniform sampler2D uSatMap;
  uniform float uHasSat;
  uniform float uSatMix;
  uniform float uLightMix;
  uniform vec3 uDarkBg;
  uniform vec3 uLightBg;
  uniform vec3 uGold;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec2 vUv;
  varying float vMeters;

  float contourLine(float meters, float stepMeters, float thickness) {
    float scaled = meters / stepMeters;
    float grid = abs(fract(scaled - 0.5) - 0.5) / max(fwidth(scaled), 0.0001);
    return 1.0 - smoothstep(thickness * 0.45, thickness, grid);
  }

  void main() {
    vec3 N = normalize(vNormal);
    // Bright sunlit Himalayan morning illumination
    vec3 L = normalize(vec3(0.55, 0.78, 0.42));
    float ndotl = max(dot(N, L), 0.0);
    float hemi = N.y * 0.5 + 0.5;

    // Fallback topo surface while 250KB satellite texture decodes (~20ms)
    float valleyToAlpine = smoothstep(1400.0, 4800.0, vMeters);
    float snowMask = smoothstep(4650.0, 6200.0, vMeters) * smoothstep(0.32, 0.84, N.y);

    vec3 darkFallback = mix(vec3(0.08, 0.16, 0.24), vec3(0.16, 0.27, 0.38), valleyToAlpine);
    darkFallback = mix(darkFallback, vec3(0.88, 0.93, 0.98), snowMask * 0.65);

    vec3 lightFallback = mix(vec3(0.92, 0.89, 0.84), vec3(0.85, 0.81, 0.75), valleyToAlpine);
    lightFallback = mix(lightFallback, vec3(0.99, 0.99, 0.98), snowMask * 0.75);

    vec3 fallbackSurface = mix(darkFallback, lightFallback, uLightMix) * (0.72 + 0.35 * ndotl);

    // Bright, crisp real Esri satellite imagery draped over real SRTM Nepal elevation
    vec3 satRaw = texture2D(uSatMap, vUv).rgb;
    // Gentle shadow lift so emerald foothills & valleys look bright and natural instead of dark
    vec3 satLifted = pow(max(satRaw, vec3(0.0)), vec3(0.78));
    float sunLight = mix(0.96, 1.08, uLightMix) + 0.34 * ndotl + 0.10 * hemi;
    vec3 satSurface = satLifted * sunLight;
    // Keep highlights clean and natural on bright snow summits
    satSurface = min(satSurface, vec3(1.12));

    vec3 surface = mix(fallbackSurface, satSurface, uHasSat * uSatMix);

    // Clean, subtle real-meter topographic contour overlay (250m minor in topo, 1,000m golden index)
    float minorC = contourLine(vMeters, 250.0, 1.0);
    float majorC = contourLine(vMeters, 1000.0, 1.35);
    float heightMask = smoothstep(1200.0, 2200.0, vMeters);
    vec3 minorColor = mix(vec3(0.30, 0.46, 0.60), vec3(0.55, 0.48, 0.40), uLightMix);
    surface = mix(surface, minorColor, minorC * 0.25 * (1.0 - uSatMix) * heightMask);
    surface = mix(surface, uGold, majorC * mix(0.62, 0.28, uSatMix) * heightMask);

    // Seamless atmospheric horizon blend into page background
    float dist = length(vWorldPos.xz);
    float camDist = length(cameraPosition - vWorldPos);
    float edgeFog = smoothstep(11.5, 18.0, dist);
    float depthFog = smoothstep(16.5, 36.0, camDist);
    float fogFactor = clamp(max(edgeFog, depthFog), 0.0, 1.0);

    vec3 bg = mix(uDarkBg, uLightBg, uLightMix);
    gl_FragColor = vec4(mix(surface, bg, fogFactor), 1.0);
  }
`

function buildRealAnnapurnaGeometry(dem: LoadedDem, size = 36): THREE.PlaneGeometry {
  const segs = dem.meta.gridSize - 1
  const geo = new THREE.PlaneGeometry(size, size, segs, segs)
  geo.rotateX(-Math.PI / 2)

  const pos = geo.attributes.position as THREE.BufferAttribute
  const metersArr = new Float32Array(pos.count)
  const half = size * 0.5

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const z = pos.getZ(i)
    const u = (x + half) / size
    const v = (z + half) / size

    const meters = sampleDemMeters(dem, u, v)
    metersArr[i] = meters

    const edgeDist = Math.max(Math.abs(u - 0.5) * 2, Math.abs(v - 0.5) * 2)
    const edgeFade = 1.0 - Math.pow(Math.max(0, (edgeDist - 0.82) / 0.18), 2)

    const y = metersToWorldY(meters, dem.meta, size, 1.65) * edgeFade
    pos.setY(i, y)
  }

  geo.setAttribute("aMeters", new THREE.BufferAttribute(metersArr, 1))
  geo.computeVertexNormals()
  return geo
}

function disposeSceneResources(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh
    if (mesh.geometry) mesh.geometry.dispose()
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      for (const m of mats) {
        for (const key in m) {
          const v = (m as any)[key]
          if (v && v.isTexture) v.dispose()
        }
        m.dispose()
      }
    }
  })
}

const WAYPOINTS = [
  { label: "Annapurna Sanctuary", meters: 4130, lat: 28.53, lng: 83.88 },
  { label: "Machhapuchhre Ridge", meters: 6993, lat: 28.50, lng: 83.95 },
  { label: "Annapurna I Massif", meters: 8091, lat: 28.60, lng: 83.82 },
  { label: "Tilicho Lake Basin", meters: 4919, lat: 28.68, lng: 83.85 },
  { label: "Mardi & Poon Overlook", meters: 4500, lat: 28.47, lng: 83.93 },
]

export function HimalayanScene({ mode = "satellite" }: { mode?: "satellite" | "topo" }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const { resolvedTheme } = useTheme()
  const themeRef = useRef<"dark" | "light">("dark")
  const modeRef = useRef<"satellite" | "topo">(mode)
  const [ready, setReady] = useState(false)
  const [waypoint, setWaypoint] = useState(WAYPOINTS[0])

  useEffect(() => {
    themeRef.current = resolvedTheme === "light" ? "light" : "dark"
  }, [resolvedTheme])

  useEffect(() => {
    modeRef.current = mode
  }, [mode])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let disposed = false
    let renderer: THREE.WebGLRenderer | null = null
    let scene: THREE.Scene | null = null
    let cleanupListeners: (() => void) | null = null

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    loadNepalDem("annapurna")
      .then((dem) => {
        if (disposed || !container) return

        scene = new THREE.Scene()
        const camera = new THREE.PerspectiveCamera(
          39,
          container.clientWidth / Math.max(container.clientHeight, 1),
          0.2,
          90,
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
        renderer.toneMappingExposure = 1.12
        renderer.domElement.style.display = "block"
        renderer.domElement.style.width = "100%"
        renderer.domElement.style.height = "100%"
        container.appendChild(renderer.domElement)

        // Single-draw-call Real Annapurna SRTM Terrain + Bright Esri Satellite Imagery
        const terrainGeo = buildRealAnnapurnaGeometry(dem, 36)
        const placeholderTex = new THREE.DataTexture(new Uint8Array([40, 62, 82, 255]), 1, 1)
        placeholderTex.needsUpdate = true

        const uniforms = {
          uSatMap: { value: placeholderTex as THREE.Texture },
          uHasSat: { value: 0.0 },
          uSatMix: { value: modeRef.current === "satellite" ? 1.0 : 0.0 },
          uLightMix: { value: themeRef.current === "light" ? 1.0 : 0.0 },
          uDarkBg: { value: new THREE.Color("#0c1b2c") },
          uLightBg: { value: new THREE.Color("#f8f5ef") },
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
          vertexShader: TERRAIN_VERTEX,
          fragmentShader: TERRAIN_FRAGMENT,
          uniforms,
        })

        const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat)
        terrainMesh.position.y = -3.8
        scene.add(terrainMesh)

        const cameraPath = new THREE.CatmullRomCurve3([
          new THREE.Vector3(1.2, 4.6, 17.2),
          new THREE.Vector3(8.5, 5.8, 12.2),
          new THREE.Vector3(10.2, 5.4, 2.5),
          new THREE.Vector3(-4.2, 7.2, 7.8),
          new THREE.Vector3(-9.4, 4.4, 14.5),
        ])

        const lookPath = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.0, 0.9, -1.6),
          new THREE.Vector3(-0.6, 1.4, -1.8),
          new THREE.Vector3(-1.4, 1.8, -2.5),
          new THREE.Vector3(-0.2, 1.0, -3.2),
          new THREE.Vector3(0.4, 1.1, -1.5),
        ])

        let scrollTarget = 0
        let scrollSmooth = 0
        let pointerX = 0
        let pointerY = 0
        let smoothPointerX = 0
        let smoothPointerY = 0
        let elapsed = 0
        let lastHudUpdate = 0

        const camGoal = new THREE.Vector3()
        const lookGoal = new THREE.Vector3()
        const currentCam = cameraPath.getPointAt(0)
        const currentLook = lookPath.getPointAt(0)
        camera.position.copy(currentCam)
        camera.lookAt(currentLook)

        const updateScroll = () => {
          const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1)
          scrollTarget = Math.min(1, Math.max(0, window.scrollY / maxScroll))
        }

        const handlePointerMove = (e: PointerEvent) => {
          pointerX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2
          pointerY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2
        }

        const handleResize = () => {
          if (!container || !renderer) return
          const w = container.clientWidth
          const h = Math.max(container.clientHeight, 1)
          camera.aspect = w / h
          camera.updateProjectionMatrix()
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
          renderer.setSize(w, h)
        }

        updateScroll()
        window.addEventListener("scroll", updateScroll, { passive: true })
        window.addEventListener("pointermove", handlePointerMove, { passive: true })
        window.addEventListener("resize", handleResize)

        cleanupListeners = () => {
          window.removeEventListener("scroll", updateScroll)
          window.removeEventListener("pointermove", handlePointerMove)
          window.removeEventListener("resize", handleResize)
          placeholderTex.dispose()
          if (uniforms.uSatMap.value && uniforms.uSatMap.value !== placeholderTex) {
            uniforms.uSatMap.value.dispose()
          }
        }

        const clock = new THREE.Clock()
        setReady(true)

        const activeRenderer = renderer
        const activeScene = scene

        activeRenderer.setAnimationLoop(() => {
          if (document.hidden) return
          const dt = Math.min(clock.getDelta(), 0.05)
          elapsed += dt
          const damp = 1 - Math.exp(-4.5 * dt)

          const desiredLight = themeRef.current === "light" ? 1.0 : 0.0
          uniforms.uLightMix.value +=
            (desiredLight - uniforms.uLightMix.value) * (1 - Math.exp(-7 * dt))
          const desiredSat = modeRef.current === "satellite" ? 1.0 : 0.0
          uniforms.uSatMix.value +=
            (desiredSat - uniforms.uSatMix.value) * (1 - Math.exp(-7 * dt))

          scrollSmooth += (scrollTarget - scrollSmooth) * damp
          const pScale = prefersReducedMotion ? 0 : 1
          smoothPointerX += (pointerX * pScale - smoothPointerX) * damp
          smoothPointerY += (pointerY * pScale - smoothPointerY) * damp

          cameraPath.getPointAt(scrollSmooth, camGoal)
          lookPath.getPointAt(scrollSmooth, lookGoal)

          const drift = prefersReducedMotion ? 0 : Math.sin(elapsed * 0.22) * 0.25
          camGoal.x += smoothPointerX * 1.1 + drift
          camGoal.y += -smoothPointerY * 0.5

          currentCam.lerp(camGoal, damp)
          currentLook.lerp(lookGoal, damp)

          camera.position.copy(currentCam)
          camera.lookAt(currentLook)
          activeRenderer.render(activeScene, camera)

          if (elapsed - lastHudUpdate > 0.25) {
            lastHudUpdate = elapsed
            const idx = Math.min(WAYPOINTS.length - 1, Math.floor(scrollSmooth * WAYPOINTS.length))
            const wp = WAYPOINTS[idx]
            setWaypoint((prev) => (prev.label === wp.label ? prev : wp))
          }
        })
      })
      .catch((err) => {
        console.error("Failed to load real Nepal DEM:", err)
      })

    return () => {
      disposed = true
      cleanupListeners?.()
      if (renderer) {
        renderer.setAnimationLoop(null)
        if (scene) disposeSceneResources(scene)
        renderer.dispose()
        renderer.forceContextLoss?.()
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement)
        }
      }
    }
  }, [])

  return (
    <>
      <div
        ref={containerRef}
        aria-hidden="true"
        className={`fixed inset-0 z-0 pointer-events-none transition-opacity duration-700 ${
          ready ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Quiet Real GPS & SRTM Elevation HUD */}
      <div
        aria-hidden="true"
        className="hidden md:flex fixed bottom-5 right-5 z-30 items-center gap-2.5 rounded-full border border-border/70 bg-card/85 backdrop-blur-md px-3.5 py-1.5 text-[11px] font-mono text-muted-foreground shadow-sm pointer-events-none"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-primary" />
        <span className="text-foreground font-medium">{waypoint.label}</span>
        <span className="text-muted-foreground/80">{formatCoords(waypoint.lat, waypoint.lng)}</span>
        <span className="text-primary">{waypoint.meters.toLocaleString()}m</span>
      </div>
    </>
  )
}
