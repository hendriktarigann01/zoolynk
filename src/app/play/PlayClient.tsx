/**
 * Purpose: Open-map 3D exploration loop — PlayStation HUD, biome transition, non-occluding story, foraging mini-game, collect (PRD §5, §7).
 * Caller: src/app/play/page.tsx
 * Dependencies: lucide-react, Scene, WorldTransition, WorldBackdrop, ExplorerVehicle, WorldAnimal, TouchJoystick, WorldMap, MissionPanel, store, loader, worlds
 * Main Exports: PlayClient
 * Side Effects: writes progress + play time to localStorage and syncs /api/progress when signed in.
 */

"use client";

import { useGLTF } from "@react-three/drei";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Eye,
  Music,
  Navigation,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { useRouter } from "next/navigation";
import * as THREE from "three";
import { BreakSheet } from "@/components/game/BreakSheet";
import { ExplorerVehicle, type SwimInput, type TapTarget } from "@/components/game/ExplorerVehicle";
import { MissionPanel } from "@/components/game/MissionPanel";
import { Scene, type CameraOrbit, type ScenePhase } from "@/components/game/Scene";
import { TouchJoystick } from "@/components/game/TouchJoystick";
import { WorldAnimal } from "@/components/game/WorldAnimal";
import { WorldBackdrop } from "@/components/game/WorldBackdrop";
import { WorldMap } from "@/components/game/WorldMap";
import { WorldTransition } from "@/components/game/WorldTransition";
import { AchievementBadge } from "@/components/ui/AchievementBadge";
import { BigButton } from "@/components/ui/BigButton";
import { ConfettiBurst } from "@/components/ui/ConfettiBurst";
import { PageLoader } from "@/components/ui/PageLoader";
import { loadRegionAnimals, visibleFacts } from "@/lib/content/loader";
import {
  detectNewlyEarnedBadges,
  getDailyGoal,
  type BadgeStatus,
} from "@/lib/game/achievements";
import { isMissionEligible, selectEpisodeMissions } from "@/lib/game/mission-select";
import { animalOrbitPosition, findNearestTarget, type Obstacle } from "@/lib/game/world-math";
import { getWorldConfig } from "@/lib/game/worlds";
import { currentProfile, DEFAULT_AUDIO_SETTINGS, useGameStore } from "@/lib/game/store";
import { syncMissionProgress } from "@/lib/game/sync";
import { useAmbientAudio } from "@/lib/game/useAmbientAudio";
import { useAudio } from "@/lib/game/useAudio";
import { useHydrated } from "@/lib/game/useHydrated";
import { useSfx } from "@/lib/game/useSfx";
import { useSpeech } from "@/lib/game/useSpeech";
import { MINI_GAME_TYPES, type Level, type Mission } from "@/lib/game/types";

const SWIM_KEY_CODES = new Set([
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "KeyW",
  "KeyA",
  "KeyS",
  "KeyD",
  "Space",
  "KeyE",
  "ShiftLeft",
  "ShiftRight",
  "KeyQ",
  "KeyC",
]);

const PROXIMITY_DETECT = 7.5;
const PROXIMITY_OBSERVE = 5.2;

export function PlayClient({ regionId }: { regionId: string }) {
  const router = useRouter();
  const hydrated = useHydrated();
  const world = useMemo(() => getWorldConfig(regionId), [regionId]);
  const animals = useMemo(() => loadRegionAnimals(regionId), [regionId]);
  const profile = useGameStore(currentProfile);

  const [entering, setEntering] = useState(true);
  const [loadProgress, setLoadProgress] = useState(12);
  const [assetsReady, setAssetsReady] = useState(false);
  const [loadStage, setLoadStage] = useState("Menyiapkan dunia 3D...");
  const [cameraRotated, setCameraRotated] = useState(false);
  const [phase, setPhase] = useState<ScenePhase>("explore");
  const [focusedAnimalId, setFocusedAnimalId] = useState<string>("");
  const [nearbyAnimalId, setNearbyAnimalId] = useState<string | null>(null);
  const [hasMoved, setHasMoved] = useState(false);
  const [lastMissionId, setLastMissionId] = useState<string | undefined>(undefined);
  const [storyIndex, setStoryIndex] = useState(0);
  const [episodeMissions, setEpisodeMissions] = useState<Mission[]>([]);
  const [episodeLevels, setEpisodeLevels] = useState<Level[]>([]);
  const [missionIndex, setMissionIndex] = useState(0);
  const [hintShown, setHintShown] = useState(false);
  const [lastChoice, setLastChoice] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [breakDue, setBreakDue] = useState(false);
  const [breakMinutesShown, setBreakMinutesShown] = useState(10);
  const [mapOpen, setMapOpen] = useState(false);
  const [audioMenuOpen, setAudioMenuOpen] = useState(false);
  const [celebrationBadges, setCelebrationBadges] = useState<BadgeStatus[]>([]);
  const [dailyGoalJustCompleted, setDailyGoalJustCompleted] = useState(false);
  const [trackedAnimalId, setTrackedAnimalId] = useState<string | null>(null);
  const [targetNavHint, setTargetNavHint] = useState<{ deg: number; distM: number } | null>(null);
  const [correctToast, setCorrectToast] = useState<string | null>(null);

  const playerPosRef = useRef(new THREE.Vector3(...world.playerStart));
  const playerYawRef = useRef(Math.PI);
  const focusPosRef = useRef(new THREE.Vector3(0, 1.4, 6.5));
  const focusSizeRef = useRef(2.0);
  const cameraOrbitRef = useRef<CameraOrbit>({ yaw: 0, pitch: 0.43 });
  const dragCamRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    moved: boolean;
  } | null>(null);
  const cameraDraggedAtRef = useRef(0);
  const inputRef = useRef<SwimInput>({ x: 0, y: 0, z: 0 });
  const joyRef = useRef({ x: 0, z: 0 });
  const vertBtnRef = useRef<-1 | 0 | 1>(0);
  const keysRef = useRef(new Set<string>());
  const tapTargetRef = useRef<TapTarget | null>(null);
  const animalPositionsRef = useRef<Record<string, [number, number, number]>>(
    Object.fromEntries(
      animals.map((item) => [item.id, animalOrbitPosition(world.habitats[item.id], 0, world.worldRadius)]),
    ),
  );
  const solidsRef = useRef<Record<string, Obstacle>>({});
  const prevNearbyRef = useRef<string | null>(null);
  const lastCallAtRef = useRef<Record<string, number>>({});
  const lastGlobalCallRef = useRef<number>(0);
  const startedRef = useRef<number>(0);
  const regionRecordedRef = useRef<string | null>(null);
  const greetedRef = useRef(false);
  const sessionPlayMsRef = useRef(0);
  const nextBreakAtMsRef = useRef<number | null>(null);
  const correctToastTimerRef = useRef<number | null>(null);

  const selectRegion = useGameStore((state) => state.selectRegion);
  const recordOutcome = useGameStore((state) => state.recordOutcome);
  const addPlayMs = useGameStore((state) => state.addPlayMs);
  const markBreak = useGameStore((state) => state.markBreak);
  const audioSettings = useGameStore((state) => state.audio ?? DEFAULT_AUDIO_SETTINGS);
  const setAudioSettings = useGameStore((state) => state.setAudioSettings);

  const { speak, stop: stopSpeech, speaking, enabled } = useSpeech(regionId);
  const { playClip, stop: stopClip } = useAudio(enabled, speak);
  const {
    playBubble,
    playSonar,
    playSuccess,
    playFanfare,
    playRetry,
    playTeleport,
    playPageFlip,
    playAnimalCall,
  } = useSfx(enabled, audioSettings.voiceVolume);
  useAmbientAudio(
    regionId,
    audioSettings.bgmMuted,
    audioSettings.bgmVolume,
    phase === "amati" || phase === "misi",
  );

  const stopAllAudio = useCallback(() => {
    stopSpeech();
    stopClip();
  }, [stopSpeech, stopClip]);

  useEffect(() => {
    const urls = new Set<string>([world.explorerModelUrl]);
    for (const animal of animals) {
      if (animal.modelUrl) urls.add(animal.modelUrl);
    }
    for (const propUrl of Object.values(world.propModels)) {
      if (propUrl) urls.add(propUrl);
    }
    for (const pod of world.ambientPods) {
      if (pod.modelUrl) urls.add(pod.modelUrl);
    }
    if (world.outerWhaleUrl) urls.add(world.outerWhaleUrl);
    if (world.jellyfishUrl) urls.add(world.jellyfishUrl);

    const mgr = THREE.DefaultLoadingManager;
    const prevStart = mgr.onStart;
    const prevProgress = mgr.onProgress;
    const prevLoad = mgr.onLoad;
    const prevError = mgr.onError;
    let settled = false;
    let loadStarted = false;

    const markAssetsReady = () => {
      if (settled) return;
      settled = true;
      setLoadProgress(92);
      setLoadStage("Menyiapkan dunia & pencahayaan...");
      setAssetsReady(true);
    };

    mgr.onStart = (_url, loaded, total) => {
      loadStarted = true;
      if (total > 0) {
        setLoadProgress(Math.max(15, Math.min(88, Math.round((loaded / total) * 85))));
      }
      setLoadStage("Memuat satwa & alam 3D...");
    };
    mgr.onProgress = (_url, loaded, total) => {
      loadStarted = true;
      if (total > 0) {
        setLoadProgress(Math.max(15, Math.min(88, Math.round((loaded / total) * 85))));
      }
    };
    mgr.onLoad = () => {
      markAssetsReady();
    };
    mgr.onError = () => {
      // Do not trap user behind preloader if a single optional asset request errors out
    };

    for (const url of urls) {
      useGLTF.preload(url);
    }

    // If all GLBs were already cached in suspend-react, LoadingManager callbacks never fire
    const cacheCheckTimer = window.setTimeout(() => {
      if (!loadStarted) markAssetsReady();
    }, 450);
    const hardFallbackTimer = window.setTimeout(() => {
      markAssetsReady();
      setLoadProgress(100);
      setEntering(false);
    }, 20000);

    return () => {
      window.clearTimeout(cacheCheckTimer);
      window.clearTimeout(hardFallbackTimer);
      mgr.onStart = prevStart;
      mgr.onProgress = prevProgress;
      mgr.onLoad = prevLoad;
      mgr.onError = prevError;
    };
  }, [world, animals]);

  const handleSceneReady = useCallback(() => {
    setLoadProgress(100);
    setLoadStage("Siap menjelajah!");
    window.setTimeout(() => setEntering(false), 260);
  }, []);

  const syncCombinedInput = useCallback(() => {
    const keys = keysRef.current;
    let kx = 0;
    let ky = 0;
    let kz = 0;
    if (keys.has("ArrowLeft") || keys.has("KeyA")) kx -= 1;
    if (keys.has("ArrowRight") || keys.has("KeyD")) kx += 1;
    if (keys.has("ArrowUp") || keys.has("KeyW")) kz -= 1;
    if (keys.has("ArrowDown") || keys.has("KeyS")) kz += 1;
    if (keys.has("Space") || keys.has("KeyE")) ky += 1;
    if (keys.has("ShiftLeft") || keys.has("ShiftRight") || keys.has("KeyQ") || keys.has("KeyC")) ky -= 1;

    const jx = joyRef.current.x;
    const jz = joyRef.current.z;
    const localX = kx !== 0 ? kx : jx;
    const localZ = kz !== 0 ? kz : jz;
    const yaw = cameraOrbitRef.current.yaw;
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const x = localX * cosY + localZ * sinY;
    const z = -localX * sinY + localZ * cosY;
    const y = ky !== 0 ? Math.sign(ky) : vertBtnRef.current;
    inputRef.current = { x, y, z };
    if (Math.hypot(localX, y, localZ) > 0.08) {
      setHasMoved(true);
      setTrackedAnimalId(null);
    }
  }, []);

  const clearInputs = useCallback(() => {
    keysRef.current.clear();
    joyRef.current = { x: 0, z: 0 };
    vertBtnRef.current = 0;
    inputRef.current = { x: 0, y: 0, z: 0 };
  }, []);

  useEffect(() => {
    startedRef.current = Date.now();
  }, []);

  useEffect(() => {
    if (!hydrated || !profile) return;
    if (regionRecordedRef.current !== regionId) {
      regionRecordedRef.current = regionId;
      selectRegion(regionId);
    }
    if (!greetedRef.current) {
      greetedRef.current = true;
      speak(world.greeting);
    }
  }, [hydrated, profile, regionId, selectRegion, speak, world.greeting]);

  useEffect(() => {
    if (phase !== "explore" || mapOpen) {
      clearInputs();
    }
  }, [phase, mapOpen, clearInputs]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (!SWIM_KEY_CODES.has(event.code)) return;
      if (event.code === "Space" && phase === "explore" && !mapOpen) {
        event.preventDefault();
      }
      keysRef.current.add(event.code);
      syncCombinedInput();
    }
    function onKeyUp(event: KeyboardEvent) {
      if (keysRef.current.delete(event.code)) {
        syncCombinedInput();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", clearInputs);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", clearInputs);
    };
  }, [phase, mapOpen, syncCombinedInput, clearInputs]);

  useEffect(() => {
    if (!hydrated) return;
    const interval = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      addPlayMs(5000);
      if (breakDue || phase === "koleksi") return;
      sessionPlayMsRef.current += 5000;
      const active = useGameStore.getState();
      if (!active.activeProfileId) return;
      const current = active.profiles.find((item) => item.id === active.activeProfileId);
      if (!current) return;
      const limit = current.session.reminderMinutes * 60_000;
      if (nextBreakAtMsRef.current === null) {
        nextBreakAtMsRef.current = limit;
      }
      if (sessionPlayMsRef.current >= nextBreakAtMsRef.current && phase === "explore") {
        setBreakMinutesShown(Math.max(1, Math.round(sessionPlayMsRef.current / 60_000)));
        setBreakDue(true);
      }
    }, 5000);
    return () => window.clearInterval(interval);
  }, [hydrated, addPlayMs, breakDue, phase]);

  useEffect(() => {
    if (!hydrated || phase !== "explore") return;
    const timer = window.setInterval(() => {
      const collectedIds = new Set(Object.keys(profile?.collection ?? {}));
      const { nearestAny } = findNearestTarget(
        playerPosRef.current.x,
        playerPosRef.current.z,
        animalPositionsRef.current,
        collectedIds,
        playerPosRef.current.y,
        Boolean(world.surfaceLocked),
      );

      let nextNearby: string | null = null;
      let bestScore = Infinity;
      const px = playerPosRef.current.x;
      const py = playerPosRef.current.y;
      const pz = playerPosRef.current.z;
      const lockedToTracked =
        Boolean(trackedAnimalId) && tapTargetRef.current?.animalId === trackedAnimalId;
      for (const item of animals) {
        if (lockedToTracked && item.id !== trackedAnimalId) continue;
        const pos = animalPositionsRef.current[item.id];
        if (!pos) continue;
        const isRiverGround =
          world.terrainMode === "river" && world.habitats[item.id]?.movement === "ground";
        const solidR = solidsRef.current[item.id]?.r ?? 0.9;
        const range = isRiverGround ? 10.5 : Math.max(PROXIMITY_OBSERVE, solidR + 3.6);
        const d = world.surfaceLocked
          ? Math.hypot(pos[0] - px, pos[2] - pz)
          : Math.hypot(pos[0] - px, pos[1] - py, pos[2] - pz);
        if (d > range) continue;
        const trackedBonus = trackedAnimalId === item.id ? 6.0 : 0;
        const score = d - trackedBonus - (isRiverGround ? 3.5 : 0) - (collectedIds.has(item.id) ? 0 : 1.0);
        if (score < bestScore) {
          bestScore = score;
          nextNearby = item.id;
        }
      }
      if (trackedAnimalId && nextNearby === trackedAnimalId) {
        tapTargetRef.current = null;
        setTrackedAnimalId(null);
      }
      if (nextNearby && nextNearby !== prevNearbyRef.current) {
        playSonar();
      }
      if (nearestAny && nearestAny.distance <= 11) {
        const now = Date.now();
        const lastForAnimal = lastCallAtRef.current[nearestAny.id] ?? 0;
        if (now - lastGlobalCallRef.current >= 3500 && now - lastForAnimal >= 12_000) {
          const intensity = Math.max(0.35, 1 - nearestAny.distance / 14);
          if (playAnimalCall(nearestAny.id, intensity)) {
            lastCallAtRef.current[nearestAny.id] = now;
            lastGlobalCallRef.current = now;
          }
        }
      }
      prevNearbyRef.current = nextNearby;
      setNearbyAnimalId(nextNearby);
    }, 140);
    return () => window.clearInterval(timer);
  }, [hydrated, phase, animals, profile?.collection, playSonar, playAnimalCall, world, trackedAnimalId]);

  const focusedAnimal = useMemo(
    () => animals.find((item) => item.id === focusedAnimalId),
    [animals, focusedAnimalId],
  );

  const nearbyAnimal = useMemo(
    () => animals.find((item) => item.id === nearbyAnimalId),
    [animals, nearbyAnimalId],
  );

  const trackedAnimal = useMemo(
    () => animals.find((item) => item.id === trackedAnimalId),
    [animals, trackedAnimalId],
  );

  useEffect(() => {
    if (!trackedAnimalId || phase !== "explore") {
      return;
    }
    const updateHint = () => {
      const pos = animalPositionsRef.current[trackedAnimalId];
      if (!pos) return;
      const dx = pos[0] - playerPosRef.current.x;
      const dz = pos[2] - playerPosRef.current.z;
      const distM = Math.max(1, Math.round(Math.hypot(dx, dz)));
      const bearing = Math.atan2(dx, dz) - playerYawRef.current;
      const deg = ((bearing * 180) / Math.PI + 360) % 360;
      setTargetNavHint({ deg, distM });
    };
    updateHint();
    const timer = window.setInterval(updateHint, 250);
    return () => window.clearInterval(timer);
  }, [trackedAnimalId, phase]);

  const activeMission = episodeMissions[missionIndex] ?? null;
  const activeMissionLevel: Level = episodeLevels[missionIndex] ?? 1;

  const startObserve = useCallback(
    (targetId: string) => {
      const target = animals.find((item) => item.id === targetId);
      if (!target) return;
      const pos =
        animalPositionsRef.current[targetId] ??
        animalOrbitPosition(world.habitats[targetId], 0, world.worldRadius);
      focusPosRef.current.set(pos[0], pos[1], pos[2]);
      focusSizeRef.current = target.targetSize ?? 2.0;
      tapTargetRef.current = null;
      setTrackedAnimalId(null);
      setMapOpen(false);
      setStoryIndex(0);
      setFocusedAnimalId(targetId);
      setPhase("amati");
      playAnimalCall(targetId, 0.75);
      const firstBeat =
        target.story?.[0]?.text ?? visibleFacts(target)[0]?.text ?? target.tagline;
      speak(firstBeat);
    },
    [animals, playAnimalCall, speak, world],
  );

  const handleNextStory = useCallback(() => {
    const beats = focusedAnimal?.story ?? [];
    const next = storyIndex + 1;
    if (next >= beats.length) return;
    playPageFlip();
    setStoryIndex(next);
    speak(beats[next].text);
  }, [focusedAnimal, storyIndex, speak, playPageFlip]);

  const handlePrevStory = useCallback(() => {
    const beats = focusedAnimal?.story ?? [];
    const prev = storyIndex - 1;
    if (prev < 0) return;
    playPageFlip();
    setStoryIndex(prev);
    speak(beats[prev].text);
  }, [focusedAnimal, storyIndex, speak, playPageFlip]);

  const handleTapFloor = useCallback(
    (x: number, z: number) => {
      if (phase !== "explore" || mapOpen) return;
      if (Date.now() - cameraDraggedAtRef.current < 160) return;
      setTrackedAnimalId(null);
      tapTargetRef.current = { x, z };
      setHasMoved(true);
      playBubble();
    },
    [phase, mapOpen, playBubble],
  );

  const handleCanvasPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (phase !== "explore" || mapOpen || entering) return;
      dragCamRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        lastX: event.clientX,
        lastY: event.clientY,
        moved: false,
      };
    },
    [phase, mapOpen, entering],
  );

  const handleCanvasPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const drag = dragCamRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      const dx = event.clientX - drag.lastX;
      const dy = event.clientY - drag.lastY;
      drag.lastX = event.clientX;
      drag.lastY = event.clientY;
      if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 8) {
        drag.moved = true;
      }
      if (!drag.moved) return;
      cameraOrbitRef.current.yaw -= dx * 0.0065;
      cameraOrbitRef.current.pitch = Math.max(
        0.14,
        Math.min(0.92, cameraOrbitRef.current.pitch + dy * 0.0045),
      );
      cameraDraggedAtRef.current = Date.now();
      setCameraRotated(true);
      syncCombinedInput();
    },
    [syncCombinedInput],
  );

  const handleCanvasPointerUp = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragCamRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (drag.moved) {
      cameraDraggedAtRef.current = Date.now();
    }
    dragCamRef.current = null;
  }, []);

  const resetCameraOrbit = useCallback(() => {
    cameraOrbitRef.current = { yaw: 0, pitch: 0.43 };
    setCameraRotated(false);
    syncCombinedInput();
  }, [syncCombinedInput]);

  const handleTapAnimal = useCallback(
    (targetId: string) => {
      if (phase !== "explore" || mapOpen) return;
      const pos =
        animalPositionsRef.current[targetId] ??
        animalOrbitPosition(world.habitats[targetId], 0, world.worldRadius);
      const dist = Math.hypot(
        pos[0] - playerPosRef.current.x,
        pos[1] - playerPosRef.current.y,
        pos[2] - playerPosRef.current.z,
      );
      const tapRange =
        world.terrainMode === "river" && world.habitats[targetId]?.movement === "ground"
          ? 11.5
          : PROXIMITY_DETECT;
      if (dist <= tapRange) {
        startObserve(targetId);
        return;
      }
      tapTargetRef.current = { x: pos[0], z: pos[2], y: pos[1] };
      setHasMoved(true);
      playBubble();
    },
    [phase, mapOpen, playBubble, startObserve, world],
  );

  const handleJoystickMove = useCallback(
    (x: number, z: number) => {
      joyRef.current = { x, z };
      syncCombinedInput();
    },
    [syncCombinedInput],
  );

  const handleVerticalPress = useCallback(
    (dir: -1 | 0 | 1) => {
      vertBtnRef.current = dir;
      syncCombinedInput();
    },
    [syncCombinedInput],
  );

  const handleMapOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (nextOpen) {
        clearInputs();
      } else {
        stopAllAudio();
      }
      setMapOpen(nextOpen);
    },
    [clearInputs, stopAllAudio],
  );

  const handleNavigateFromMap = useCallback(
    (x: number, z: number, y?: number, animalId?: string) => {
      stopAllAudio();
      tapTargetRef.current = { x, z, y, animalId };
      setTrackedAnimalId(animalId ?? null);
      setHasMoved(true);
      setMapOpen(false);
      playTeleport();
    },
    [stopAllAudio, playTeleport],
  );

  const handleStartMission = useCallback(() => {
    const fresh = currentProfile(useGameStore.getState());
    if (!focusedAnimal || !fresh) return;
    const candidates = focusedAnimal.missions.filter((item) =>
      isMissionEligible(item, focusedAnimal),
    );
    const pickedList = selectEpisodeMissions(candidates, fresh.age, {
      level: fresh.level,
      levelForSkill: (skill) => fresh.skills[skill]?.level ?? fresh.level,
      favorites: fresh.favorites.animals,
      favoriteMissionTypes: fresh.favorites.missionTypes,
      lastMissionId,
    });
    if (pickedList.length === 0) return;
    setEpisodeMissions(pickedList);
    setEpisodeLevels(pickedList.map((m) => fresh.skills[m.skill]?.level ?? fresh.level));
    setMissionIndex(0);
    startedRef.current = Date.now();
    setAttempt(0);
    setHintShown(false);
    setLastChoice(null);
    setPhase("misi");
  }, [focusedAnimal, lastMissionId]);

  const handleSpeakPrompt = useCallback(
    (force = false) => {
      if (activeMission && !MINI_GAME_TYPES.has(activeMission.type)) {
        speak(activeMission.prompt, { force });
      }
    },
    [activeMission, speak],
  );

  const handleHint = useCallback(() => {
    if (!activeMission) return;
    setHintShown(true);
  }, [activeMission]);

  const handleListen = useCallback(() => {
    if (!focusedAnimal || !activeMission) return;
    playClip(focusedAnimal.audioUrl, activeMission.prompt);
  }, [focusedAnimal, activeMission, playClip]);

  const handleAnswer = useCallback(
    (choice: string) => {
      if (!activeMission || !focusedAnimal) return;
      setLastChoice(choice);
      const passed = choice === activeMission.answer;
      const isFinal = missionIndex + 1 >= episodeMissions.length;
      const activeBefore = useGameStore.getState().profiles.find(
        (p) => p.id === useGameStore.getState().activeProfileId,
      );
      const prevCollection = activeBefore?.collection ?? {};
      const prevMemoryStats = activeBefore?.memoryStats;
      const prevDaily = getDailyGoal(prevCollection);

      recordOutcome({
        animalId: focusedAnimal.id,
        regionId,
        missionId: activeMission.id,
        skill: activeMission.skill,
        type: activeMission.type,
        passed,
        hintsUsed: hintShown ? 1 : 0,
        elapsedMs: Date.now() - startedRef.current,
        unlockCollection: passed && isFinal,
      });
      const updated = currentProfile(useGameStore.getState());
      if (updated) {
        void syncMissionProgress(updated, {
          regionId,
          animalId: focusedAnimal.id,
          skill: activeMission.skill,
          passed,
        });
      }
      if (passed && !isFinal) {
        playSuccess();
        speak("Benar!");
        const note = activeMission.hint ? `Benar! ${activeMission.hint}` : "Hebat! Jawaban tepat!";
        setCorrectToast(note);
        if (correctToastTimerRef.current) window.clearTimeout(correctToastTimerRef.current);
        correctToastTimerRef.current = window.setTimeout(() => setCorrectToast(null), 1600);
        setMissionIndex((value) => value + 1);
        startedRef.current = Date.now();
        setAttempt(0);
        setHintShown(false);
        setLastChoice(null);
        return;
      }
      if (passed) {
        const nextCollection = updated?.collection ?? prevCollection;
        const newlyEarned = detectNewlyEarnedBadges(
          prevCollection,
          nextCollection,
          prevMemoryStats,
          updated?.memoryStats,
        );
        const nextDaily = getDailyGoal(nextCollection);
        const completedDailyNow = !prevDaily.completed && nextDaily.completed;
        setCelebrationBadges(newlyEarned);
        setDailyGoalJustCompleted(completedDailyNow);
        if (newlyEarned.length > 0 || completedDailyNow) {
          playFanfare();
        } else {
          playSuccess();
        }
        speak("Hebat, kartu baru terbuka!");
        setLastMissionId(activeMission.id);
        setPhase("koleksi");
        return;
      }
      playRetry();
      speak("Coba sekali lagi.");
      setHintShown(true);
      setAttempt((value) => value + 1);
    },
    [
      focusedAnimal,
      activeMission,
      missionIndex,
      episodeMissions.length,
      recordOutcome,
      regionId,
      hintShown,
      playSuccess,
      playFanfare,
      playRetry,
      speak,
    ],
  );

  const resumeExplore = useCallback(() => {
    stopAllAudio();
    setPhase("explore");
    setFocusedAnimalId("");
    setStoryIndex(0);
    setEpisodeMissions([]);
    setEpisodeLevels([]);
    setMissionIndex(0);
    setAttempt(0);
    setHintShown(false);
    setLastChoice(null);
    setCelebrationBadges([]);
    setDailyGoalJustCompleted(false);
    if (correctToastTimerRef.current) {
      window.clearTimeout(correctToastTimerRef.current);
      correctToastTimerRef.current = null;
    }
    setCorrectToast(null);
    prevNearbyRef.current = null;
  }, [stopAllAudio]);

  useEffect(() => {
    return () => {
      if (correctToastTimerRef.current) {
        window.clearTimeout(correctToastTimerRef.current);
      }
    };
  }, []);

  if (!hydrated) return <PageLoader label="Menyiapkan petualangan..." />;

  if (!profile) {
    return (
      <main className="grid h-full place-items-center p-8">
        <BigButton tone="sea" onClick={() => router.push("/")}>
          Mulai dulu
        </BigButton>
      </main>
    );
  }

  const collectedSet = new Set(Object.keys(profile.collection));
  const regionCollectedCount = animals.filter((animal) => collectedSet.has(animal.id)).length;
  const todayGoal = getDailyGoal(profile.collection);
  const hideFocusedAnimal =
    phase === "misi" &&
    (activeMission?.type === "cari-kamuflase" || activeMission?.type === "kamuflase");

  return (
    <main className="relative h-full w-full overflow-hidden">
      <WorldTransition
        visible={entering}
        world={world}
        progress={loadProgress}
        stageLabel={loadStage}
      />

      <div
        className="h-full w-full touch-none"
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={handleCanvasPointerUp}
        onPointerCancel={handleCanvasPointerUp}
      >
        <Scene
          world={world}
          phase={phase}
          entering={entering}
          assetsReady={assetsReady}
          onSceneReady={handleSceneReady}
          playerPosRef={playerPosRef}
          focusPosRef={focusPosRef}
          focusSizeRef={focusSizeRef}
          cameraOrbitRef={cameraOrbitRef}
        >
          <WorldBackdrop world={world} playerPosRef={playerPosRef} onTapFloor={handleTapFloor} />
          <ExplorerVehicle
            world={world}
            inputRef={inputRef}
            tapTargetRef={tapTargetRef}
            playerPosRef={playerPosRef}
            playerYawRef={playerYawRef}
            solidsRef={solidsRef}
            animalPositionsRef={animalPositionsRef}
            onArrivedTarget={() => setTrackedAnimalId(null)}
            frozen={phase !== "explore" || mapOpen}
            visible={phase === "explore"}
          />
          {animals.map((animal) => (
            <WorldAnimal
              key={animal.id}
              world={world}
              animal={animal}
              collected={collectedSet.has(animal.id)}
              isFocused={focusedAnimalId === animal.id}
              hiddenForMission={hideFocusedAnimal && focusedAnimalId === animal.id}
              phase={phase}
              playerPosRef={playerPosRef}
              animalPositionsRef={animalPositionsRef}
              solidsRef={solidsRef}
              onTapAnimal={handleTapAnimal}
            />
          ))}
        </Scene>
      </div>

      <header className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-start justify-between gap-2 p-4">
        <button
          type="button"
          onClick={() => {
            stopAllAudio();
            router.push("/");
          }}
          className="pointer-events-auto flex min-h-11 items-center gap-1.5 rounded-full border-2 border-foam/35 bg-deep/75 px-4 text-sm font-bold text-foam shadow-[0_4px_12px_rgba(6,40,56,0.35)] backdrop-blur-md"
          aria-label="Kembali"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>
            {regionCollectedCount}/{animals.length}
          </span>
        </button>

        {phase === "explore" && trackedAnimal ? (
        <div className="pointer-events-none absolute inset-x-0 top-24 z-20 flex justify-center px-4">
          <div className="pointer-events-auto flex items-center gap-2 rounded-full border-2 border-foam/40 bg-deep/85 px-3.5 py-1.5 text-xs font-bold text-foam shadow-md backdrop-blur-md">
            {targetNavHint ? (
              <Navigation
                className="h-3.5 w-3.5 shrink-0 text-sun transition-transform"
                style={{ transform: `rotate(${Math.round(targetNavHint.deg)}deg)` }}
              />
            ) : null}
            <span>
              Menuju {trackedAnimal.name}
              {targetNavHint ? ` (${targetNavHint.distM}m)` : "..."}
            </span>
            <button
              type="button"
              onClick={() => {
                tapTargetRef.current = null;
                setTrackedAnimalId(null);
              }}
              className="rounded-full bg-coral px-2.5 py-0.5 text-xs font-extrabold text-white"
            >
              Batal
            </button>
          </div>
        </div>
      ) : null}

      {phase === "explore" ? (
          <WorldMap
            world={world}
            animals={animals}
            collection={profile.collection}
            playerPosRef={playerPosRef}
            playerYawRef={playerYawRef}
            animalPositionsRef={animalPositionsRef}
            open={mapOpen}
            onOpenChange={handleMapOpenChange}
            onNavigateTo={handleNavigateFromMap}
          />
        ) : null}

        <div className="pointer-events-auto relative flex items-center gap-2">
          {phase === "explore" && cameraRotated ? (
            <button
              type="button"
              onClick={resetCameraOrbit}
              aria-label="Reset kamera"
              className="flex min-h-11 items-center gap-1 rounded-full border-2 border-foam/35 bg-deep/75 px-3 text-xs font-bold text-foam shadow-[0_4px_12px_rgba(6,40,56,0.35)] backdrop-blur-md"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Kamera</span>
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => setAudioMenuOpen((open) => !open)}
            className="flex min-h-11 items-center gap-1.5 rounded-full border-2 border-foam/35 bg-deep/75 px-4 text-sm font-bold text-foam shadow-[0_4px_12px_rgba(6,40,56,0.35)] backdrop-blur-md"
          >
            {enabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            <span>{enabled ? "Suara" : "Bisu"}</span>
          </button>

          {audioMenuOpen ? (
            <div
              role="dialog"
              aria-label="Pengaturan permainan"
              className="absolute right-0 top-13 z-40 w-68 rounded-3xl border-2 border-ink bg-foam/95 p-4 text-ink shadow-[0_8px_0_0_var(--color-ink)] backdrop-blur-md"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-extrabold">
                  <Volume2 className="h-4 w-4 text-sea" />
                  <span>Narasi &amp; Efek</span>
                </span>
                <button
                  type="button"
                  onClick={() => setAudioSettings({ voiceMuted: !audioSettings.voiceMuted })}
                  className={`rounded-full border border-ink px-2.5 py-0.5 text-xs font-bold ${
                    audioSettings.voiceMuted ? "bg-coral text-white" : "bg-white text-ink"
                  }`}
                >
                  {audioSettings.voiceMuted ? "Mati" : "Aktif"}
                </button>
              </div>
              <input
                type="range"
                aria-label="Volume narasi dan efek"
                min={0}
                max={1}
                step={0.05}
                value={audioSettings.voiceVolume}
                onChange={(event) =>
                  setAudioSettings({ voiceVolume: Number(event.target.value), voiceMuted: false })
                }
                className="mb-4 w-full accent-sea"
              />

              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-extrabold">
                  <Music className="h-4 w-4 text-leaf" />
                  <span>Musik &amp; Alam</span>
                </span>
                <button
                  type="button"
                  onClick={() => setAudioSettings({ bgmMuted: !audioSettings.bgmMuted })}
                  className={`rounded-full border border-ink px-2.5 py-0.5 text-xs font-bold ${
                    audioSettings.bgmMuted ? "bg-coral text-white" : "bg-white text-ink"
                  }`}
                >
                  {audioSettings.bgmMuted ? "Mati" : "Aktif"}
                </button>
              </div>
              <input
                type="range"
                aria-label="Volume musik dan alam"
                min={0}
                max={1}
                step={0.05}
                value={audioSettings.bgmVolume}
                onChange={(event) =>
                  setAudioSettings({ bgmVolume: Number(event.target.value), bgmMuted: false })
                }
                className="w-full accent-leaf"
              />
            </div>
          ) : null}
        </div>
      </header>

      {phase === "explore" && trackedAnimal ? (
        <div className="pointer-events-none absolute inset-x-0 top-24 z-20 flex justify-center px-4">
          <div className="pointer-events-auto flex items-center gap-2 rounded-full border-2 border-foam/40 bg-deep/85 px-3.5 py-1.5 text-xs font-bold text-foam shadow-md backdrop-blur-md">
            {targetNavHint ? (
              <Navigation
                className="h-3.5 w-3.5 shrink-0 text-sun transition-transform"
                style={{ transform: `rotate(${Math.round(targetNavHint.deg)}deg)` }}
              />
            ) : null}
            <span>
              Menuju {trackedAnimal.name}
              {targetNavHint ? ` (${targetNavHint.distM}m)` : "..."}
            </span>
            <button
              type="button"
              onClick={() => {
                tapTargetRef.current = null;
                setTrackedAnimalId(null);
              }}
              className="rounded-full bg-coral px-2.5 py-0.5 text-xs font-extrabold text-white"
            >
              Batal
            </button>
          </div>
        </div>
      ) : null}

      {phase === "explore" ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-5 z-20 flex items-end justify-between gap-2 px-4">
          <TouchJoystick onMove={handleJoystickMove} />

          <div className="flex min-w-0 flex-1 items-end justify-center pb-2">
            {nearbyAnimal ? (
              <BigButton
                tone="coral"
                className="pointer-events-auto flex min-h-14 max-w-[180px] items-center gap-1.5 px-4 py-2 text-center text-base leading-tight sm:max-w-[230px]"
                onClick={() => startObserve(nearbyAnimal.id)}
              >
                <Eye className="h-5 w-5 shrink-0" />
                <span>Amati {nearbyAnimal.name}</span>
              </BigButton>
            ) : !hasMoved ? (
              <div className="rounded-full border-2 border-foam/35 bg-deep/75 px-4 py-2 text-center text-xs font-bold text-foam shadow-[0_4px_12px_rgba(6,40,56,0.35)] backdrop-blur-md sm:text-sm">
                Geser / ketuk peta
              </div>
            ) : null}
          </div>

          {!world.surfaceLocked ? (
            <div className="pointer-events-auto flex shrink-0 flex-col gap-2.5">
              <button
                type="button"
                aria-label="Naik"
                onPointerDown={(event) => {
                  event.currentTarget.setPointerCapture(event.pointerId);
                  handleVerticalPress(1);
                }}
                onPointerUp={() => handleVerticalPress(0)}
                onPointerCancel={() => handleVerticalPress(0)}
                className="flex h-14 w-14 shrink-0 touch-none flex-col items-center justify-center rounded-full border-2 border-foam/45 bg-deep/70 text-foam shadow-[0_4px_12px_rgba(6,40,56,0.4)] backdrop-blur-md select-none active:translate-y-0.5"
              >
                <ChevronUp className="h-5 w-5" />
                <span className="text-xs font-bold leading-none">Naik</span>
              </button>
              <button
                type="button"
                aria-label="Turun"
                onPointerDown={(event) => {
                  event.currentTarget.setPointerCapture(event.pointerId);
                  handleVerticalPress(-1);
                }}
                onPointerUp={() => handleVerticalPress(0)}
                onPointerCancel={() => handleVerticalPress(0)}
                className="flex h-14 w-14 shrink-0 touch-none flex-col items-center justify-center rounded-full border-2 border-foam/45 bg-deep/70 text-foam shadow-[0_4px_12px_rgba(6,40,56,0.4)] backdrop-blur-md select-none active:translate-y-0.5"
              >
                <ChevronDown className="h-5 w-5" />
                <span className="text-xs font-bold leading-none">Turun</span>
              </button>
            </div>
          ) : (
            <div className="w-14 shrink-0" aria-hidden="true" />
          )}
        </div>
      ) : null}

      {phase === "amati" && focusedAnimal ? (() => {
        const storyBeats = focusedAnimal.story ?? [];
        const currentBeat = storyBeats[storyIndex];
        const hasMoreStory = storyIndex + 1 < storyBeats.length;
        const beatSpeech = currentBeat?.text ?? focusedAnimal.tagline;
        return (
          <div className="pointer-events-auto absolute inset-x-0 bottom-4 z-20 flex justify-center px-3 md:inset-x-auto md:right-6 md:bottom-6 md:px-0">
            <div className="w-full max-w-sm rounded-[2rem] border-2 border-ink bg-foam/95 p-4 shadow-[0_8px_0_0_var(--color-ink)] backdrop-blur-md md:w-[350px]">
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={resumeExplore}
                  className="flex min-h-9 items-center gap-1 rounded-full border-2 border-ink bg-white px-3 text-xs font-bold"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Jelajah</span>
                </button>
                <span className="text-xs font-extrabold text-deep/75">
                  {world.habitats[focusedAnimal.id]?.zoneName ?? world.name}
                  {storyBeats.length > 0 ? ` · Cerita ${storyIndex + 1}/${storyBeats.length}` : ""}
                </span>
              </div>

              <div className="mb-2.5 flex items-center gap-3 md:block">
                {focusedAnimal.cardImageUrl ? (
                  <img
                    src={focusedAnimal.cardImageUrl}
                    alt={focusedAnimal.name}
                    className="h-16 w-20 shrink-0 rounded-2xl border-2 border-ink object-cover md:mb-3 md:aspect-[16/10] md:h-auto md:w-full"
                  />
                ) : null}
                <div className="flex min-w-0 flex-1 items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-lg font-extrabold leading-tight md:text-xl">{focusedAnimal.name}</p>
                    {currentBeat ? (
                      <p className="text-xs font-extrabold text-coral">{currentBeat.title}</p>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => (speaking ? stopAllAudio() : speak(beatSpeech, { force: true }))}
                    className="flex min-h-9 shrink-0 items-center gap-1 rounded-full border-2 border-ink bg-white px-2.5 text-xs font-bold"
                  >
                    {speaking ? (
                      <Square className="h-3.5 w-3.5 fill-current" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5" />
                    )}
                    <span>{speaking ? "Berhenti" : "Dengar"}</span>
                  </button>
                </div>
              </div>

              <p className="mb-3 text-sm font-medium leading-snug text-deep/85">{beatSpeech}</p>
              <div className="flex items-center gap-2">
                {storyIndex > 0 ? (
                  <BigButton
                    tone="plain"
                    className="flex min-h-12 shrink-0 items-center justify-center gap-1 px-4 text-sm"
                    onClick={handlePrevStory}
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Sebelumnya</span>
                  </BigButton>
                ) : null}
                {hasMoreStory ? (
                  <BigButton
                    tone="sea"
                    className="flex min-h-12 flex-1 items-center justify-center gap-1.5 text-base"
                    onClick={handleNextStory}
                  >
                    <span>Lanjut</span>
                    <ArrowRight className="h-4 w-4" />
                  </BigButton>
                ) : (
                  <BigButton
                    tone="coral"
                    className="min-h-14 flex-1 text-lg"
                    onClick={handleStartMission}
                  >
                    Mulai Tantangan
                  </BigButton>
                )}
              </div>
            </div>
          </div>
        );
      })() : null}

      {phase === "misi" && activeMission ? (
        <>
          {correctToast ? (
            <div className="pointer-events-none absolute inset-x-0 top-20 z-30 flex justify-center px-4">
              <div className="rounded-full border-2 border-ink bg-leaf px-4 py-1.5 text-xs font-extrabold text-white shadow-md">
                {correctToast}
              </div>
            </div>
          ) : null}
          <MissionPanel
            key={activeMission.id}
            mission={activeMission}
            regionId={regionId}
            level={activeMissionLevel}
            stepIndex={missionIndex}
            totalSteps={episodeMissions.length}
            attempt={attempt}
            hintShown={hintShown}
            speaking={speaking}
            onHint={handleHint}
            onSpeakPrompt={handleSpeakPrompt}
            onStopPrompt={stopAllAudio}
            onListen={handleListen}
            onWrongAttempt={playRetry}
            onAnswer={handleAnswer}
            lastChoice={lastChoice}
          />
        </>
      ) : null}

      {phase === "koleksi" && focusedAnimal ? (
        <div className="absolute inset-0 z-30 grid place-items-center bg-ink/80 p-6">
          <ConfettiBurst />
          <div className="relative z-10 w-full max-w-sm rounded-[2rem] border-2 border-ink bg-foam p-6 shadow-[0_8px_0_0_var(--color-ink)]">
            <p className="text-center text-2xl font-extrabold">Kartu baru</p>
            <p className="mt-1 text-center text-lg font-extrabold text-deep">{focusedAnimal.name}</p>
            {focusedAnimal.cardImageUrl ? (
              <img
                src={focusedAnimal.cardImageUrl}
                alt={focusedAnimal.name}
                className="mt-3 aspect-[4/3] w-full rounded-2xl border-2 border-ink object-cover"
              />
            ) : null}
            <p className="mt-3 text-center text-sm font-medium text-deep/80">
              {visibleFacts(focusedAnimal)[0]?.text}
            </p>
            <div className="mt-3 flex flex-wrap justify-center gap-1.5">
              <span className="rounded-full border border-ink/30 bg-white px-3 py-1 text-xs font-bold text-deep">
                Koleksi {world.name}: {regionCollectedCount}/{animals.length}
              </span>
              <span className="rounded-full border border-ink/30 bg-white px-3 py-1 text-xs font-bold text-deep">
                Target Hari Ini: {todayGoal.doneToday}/{todayGoal.target} satwa
              </span>
            </div>
            {celebrationBadges.length > 0 || dailyGoalJustCompleted ? (
              <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                {dailyGoalJustCompleted ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-ink bg-sun px-3 py-1 text-xs font-extrabold text-ink">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Target Harian Tercapai!</span>
                  </span>
                ) : null}
                {celebrationBadges.map((badge) => (
                  <span
                    key={badge.id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-ink bg-sea py-0.5 pl-1 pr-3 text-xs font-extrabold text-foam"
                  >
                    <AchievementBadge badgeId={badge.id} earned size="sm" className="h-6 w-6" />
                    <span>Lencana: {badge.title}</span>
                  </span>
                ))}
              </div>
            ) : null}
            <BigButton tone="coral" className="mt-5 w-full" onClick={resumeExplore}>
              Jelajah lagi
            </BigButton>
          </div>
        </div>
      ) : null}

      {breakDue && phase === "explore" ? (
        <BreakSheet
          minutes={breakMinutesShown}
          onRest={() => {
            stopAllAudio();
            markBreak();
            setBreakDue(false);
            router.push("/");
          }}
          onContinue={() => {
            stopAllAudio();
            nextBreakAtMsRef.current = sessionPlayMsRef.current + 5 * 60_000;
            markBreak();
            setBreakDue(false);
          }}
        />
      ) : null}
    </main>
  );
}
