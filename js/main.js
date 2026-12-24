import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { content } from "./data/content.js";

document.documentElement.classList.add("has-js");
gsap.registerPlugin(ScrollTrigger);

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
const isMobile = matchMedia("(max-width: 760px)").matches;
const canvas = document.querySelector("#webgl");
const navLinks = [...document.querySelectorAll(".nav-link")];
const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav-links");

function setLoaderProgress(value, label) {
  document.querySelector("#loader-value").textContent = String(Math.round(value));
  document.querySelector("#loader-progress").style.width = `${value}%`;
  document.querySelector("#loader-label").textContent = label;
}
setLoaderProgress(18, "INITIALIZING");

function closeMenu() {
  menuToggle?.setAttribute("aria-expanded", "false");
  menuToggle?.setAttribute("aria-label", "Open navigation menu");
  nav?.classList.remove("is-open");
}
menuToggle?.addEventListener("click", () => {
  const open = menuToggle.getAttribute("aria-expanded") !== "true";
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
  nav?.classList.toggle("is-open", open);
});
navLinks.forEach(link => link.addEventListener("click", closeMenu));

const sections = [...document.querySelectorAll("main > section[id]")];
const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    navLinks.forEach(link => {
      const active = link.hash === `#${entry.target.id}`;
      link.classList.toggle("active", active);
      active ? link.setAttribute("aria-current", "location") : link.removeAttribute("aria-current");
    });
  });
}, { rootMargin: "-35% 0px -55%", threshold: 0 });
sections.forEach(section => sectionObserver.observe(section));

function updateScrollProgress() {
  const max = document.documentElement.scrollHeight - innerHeight;
  const progress = max > 0 ? scrollY / max : 0;
  document.querySelector(".scroll-progress span").style.width = `${progress * 100}%`;
}
addEventListener("scroll", updateScrollProgress, { passive: true });
updateScrollProgress();

document.querySelectorAll(".reveal").forEach((element, index) => {
  if (reducedMotion) {
    element.classList.add("is-visible");
  } else {
    element.style.transitionDelay = `${Math.min(index % 4, 3) * 45}ms`;
  }
});
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach(element => revealObserver.observe(element));

const copyButton = document.querySelector(".copy-email");
copyButton?.addEventListener("click", async () => {
  const status = document.querySelector(".copy-status");
  try {
    await navigator.clipboard.writeText(copyButton.dataset.email);
    status.textContent = "Email copied.";
  } catch {
    status.textContent = content.email;
  }
  setTimeout(() => { status.textContent = ""; }, 3000);
});

if (finePointer && !reducedMotion) {
  const cursor = document.querySelector(".cursor");
  addEventListener("pointermove", event => {
    cursor.style.opacity = "1";
    cursor.style.left = `${event.clientX}px`;
    cursor.style.top = `${event.clientY}px`;
  }, { passive: true });
  document.querySelectorAll("a,button,.skill-group").forEach(element => {
    element.addEventListener("pointerenter", () => cursor.classList.add("is-link"));
    element.addEventListener("pointerleave", () => cursor.classList.remove("is-link"));
  });
}

const skillEntries = [
  ["Java", "languages"], ["Python", "languages"], ["SQL", "languages"],
  ["HTML5", "web"], ["CSS3", "web"],
  ["Spring Boot", "database"], ["PostgreSQL", "database"], ["GitHub", "tools"]
];
const skillPoints = document.querySelector("#skill-points");
skillEntries.forEach(([label, group], index) => {
  const point = document.createElement("button");
  point.type = "button";
  point.className = "skill-point";
  point.dataset.group = group;
  point.textContent = label.length > 7 ? label.slice(0, 5) : label;
  point.setAttribute("aria-label", label);
  const angle = (index / skillEntries.length) * Math.PI * 2 - Math.PI / 2;
  const radiusX = isMobile ? 41 : 38;
  const radiusY = isMobile ? 38 : 28;
  point.style.left = `${50 + Math.cos(angle) * radiusX}%`;
  point.style.top = `${50 + Math.sin(angle) * radiusY}%`;
  skillPoints.append(point);
});
function setSkillGroup(group) {
  document.querySelectorAll(".skill-point").forEach(point => point.classList.toggle("is-active", point.dataset.group === group));
  document.querySelectorAll(".skill-group").forEach(section => section.classList.toggle("is-active", section.dataset.group === group));
}
document.querySelectorAll(".skill-point,.skill-group").forEach(element => {
  const group = element.dataset.group;
  element.addEventListener("pointerenter", () => setSkillGroup(group));
  element.addEventListener("focus", () => setSkillGroup(group));
  element.addEventListener("pointerleave", () => {
    document.querySelectorAll(".skill-point,.skill-group").forEach(item => item.classList.remove("is-active"));
  });
});

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.5 : 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.shadowMap.enabled = !isMobile;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x020308, isMobile ? 0.038 : 0.026);
  const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 100);
  camera.position.set(0, 0.2, 8);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const key = new THREE.DirectionalLight(0xbfd9ff, 3.2);
  key.position.set(5, 7, 7);
  key.castShadow = !isMobile;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(key);
  scene.add(new THREE.HemisphereLight(0x8ebcff, 0x020308, 0.7));
  const cyan = new THREE.PointLight(0x00e5ff, 18, 18);
  cyan.position.set(-5, 1, 3);
  scene.add(cyan);
  const blue = new THREE.PointLight(0x1e6bff, 16, 16);
  blue.position.set(5, -2, 4);
  scene.add(blue);

  const metal = new THREE.MeshStandardMaterial({ color: 0x9fb9dc, metalness: 0.82, roughness: 0.24, envMapIntensity: 1.15 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x17213a, metalness: 0.72, roughness: 0.28, envMapIntensity: 1 });
  const blueMetal = new THREE.MeshPhysicalMaterial({ color: 0x1e5ed8, metalness: 0.72, roughness: 0.18, clearcoat: 0.5, envMapIntensity: 1.2 });
  const cyanMaterial = new THREE.MeshStandardMaterial({ color: 0x00e5ff, emissive: 0x008b9d, emissiveIntensity: 1.5, metalness: 0.25, roughness: 0.2 });

  const heroGroup = new THREE.Group();
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.55, 2), metal);
  core.castShadow = true;
  heroGroup.add(core);
  [2.1, 2.55].forEach((radius, index) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, index ? 0.018 : 0.025, 10, 100), index ? cyanMaterial : blueMetal);
    ring.rotation.set(index ? 1.1 : 0.7, index ? 0.25 : -0.15, index ? 0.4 : 0.15);
    heroGroup.add(ring);
  });
  const arcCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-3.2,-1.2,0), new THREE.Vector3(-1,-2.1,.5),
    new THREE.Vector3(1.2,-1.2,1), new THREE.Vector3(3,0.2,.2)
  ]);
  const arc = new THREE.Mesh(new THREE.TubeGeometry(arcCurve, 60, 0.012, 6, false), cyanMaterial);
  heroGroup.add(arc);
  heroGroup.position.set(isMobile ? 1.8 : 3.1, isMobile ? 0.1 : 0.45, -1.5);
  scene.add(heroGroup);

  const projectGroup = new THREE.Group();
  function addPart(geometry, material, position, rotation = [0,0,0]) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...position);
    mesh.rotation.set(...rotation);
    mesh.castShadow = !isMobile;
    mesh.receiveShadow = !isMobile;
    projectGroup.add(mesh);
    return mesh;
  }
  addPart(new THREE.CapsuleGeometry(.24, 2.6, 8, 16), darkMetal, [0,0,0], [0,0,Math.PI/2]);
  addPart(new THREE.ConeGeometry(.24, .75, 20), metal, [1.7,0,0], [0,0,-Math.PI/2]);
  addPart(new THREE.BufferGeometry().setFromPoints([]), darkMetal, [0,0,0]);
  const leftWing = addPart(new THREE.ConeGeometry(.72, 2.15, 3), metal, [-.28,.02,0], [Math.PI/2,.15,Math.PI/2]);
  leftWing.scale.set(1,1,.35);
  const rightWing = addPart(new THREE.ConeGeometry(.72, 2.15, 3), blueMetal, [-.28,.02,0], [-Math.PI/2,-.15,Math.PI/2]);
  rightWing.scale.set(1,1,.35);
  addPart(new THREE.ConeGeometry(.42,.95,3), darkMetal, [-1.25,.35,0], [Math.PI/2,.05,Math.PI/2]);
  [-.12,.12].forEach(z => {
    addPart(new THREE.CylinderGeometry(.13,.18,.55,16), darkMetal, [.15,-.02,z], [Math.PI/2,0,0]);
    addPart(new THREE.CircleGeometry(.12,16), cyanMaterial, [.15,-.02,z-.28], [0,Math.PI/2,0]);
  });
  [-.6,-.35,-.1,.15].forEach((x,i) => addPart(new THREE.SphereGeometry(.035,8,8), cyanMaterial, [x,.18,i % 2 ? .09 : -.09]));
  projectGroup.position.set(7, -1.2, -3);
  projectGroup.rotation.set(0, -.55, -.12);
  scene.add(projectGroup);

  const particlesCount = isMobile ? 420 : 900;
  const particlePositions = new Float32Array(particlesCount * 3);
  for (let i = 0; i < particlesCount; i++) {
    particlePositions[i*3] = (Math.random()-.5)*20;
    particlePositions[i*3+1] = (Math.random()-.5)*12;
    particlePositions[i*3+2] = (Math.random()-.5)*12;
  }
  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions,3));
  const particleMaterial = new THREE.PointsMaterial({ color:0x78bcff,size:isMobile?.012:.018,transparent:true,opacity:.55,sizeAttenuation:true });
  const particles = new THREE.Points(particleGeometry,particleMaterial);
  scene.add(particles);

  const ground = new THREE.Mesh(new THREE.CircleGeometry(8,64), new THREE.MeshStandardMaterial({color:0x07101d,metalness:.35,roughness:.7,transparent:true,opacity:.72}));
  ground.rotation.x = -Math.PI/2;
  ground.position.set(7,-2,-3);
  ground.receiveShadow = true;
  scene.add(ground);

  const pointer = { x:0,y:0 };
  addEventListener("pointermove", event => {
    pointer.x = (event.clientX/innerWidth-.5);
    pointer.y = (event.clientY/innerHeight-.5);
  }, { passive:true });

  const features = ["Search","Book","Seat Protection","Booking Reference","Check-in","Manage"];
  const featureReadout = document.querySelector("#feature-readout");
  const featureCounter = document.querySelector("#feature-counter");
  if (!reducedMotion) {
    gsap.to(featureReadout,{opacity:1,duration:.4});
    ScrollTrigger.create({
      trigger:"#project",start:"top 62%",end:"bottom 38%",scrub:1,onUpdate:self=>{
        const index=Math.min(features.length-1,Math.floor(self.progress*features.length));
        featureReadout.querySelector("span").textContent=String(index+1).padStart(2,"0");
        featureReadout.querySelector("h3").textContent=features[index];
        featureCounter.textContent=`${String(index+1).padStart(2,"0")} / 06`;
        projectGroup.rotation.y=-.55+self.progress*1.2;
      }
    });
  }

  if (!reducedMotion) {
    gsap.timeline({scrollTrigger:{trigger:"#home",start:"top top",end:"bottom top",scrub:1}})
      .to(camera.position,{z:6.7,y:.05,duration:1},"0")
      .to(heroGroup.position,{x:isMobile?1.8:2.8,y:.2,duration:1},"0");
    gsap.timeline({scrollTrigger:{trigger:"#project",start:"top bottom",end:"bottom bottom",scrub:1}})
      .to(projectGroup.position,{x:0,y:.2,z:0,duration:1},"0")
      .to(camera.position,{x:1.4,y:.45,z:6,duration:1},"0");
  }

  let frameId;
  let visible = !document.hidden;
  let lastFrame = performance.now();
  let lowFrameCount = 0;
  function animate(now) {
    if (!visible) return;
    const delta = Math.min((now-lastFrame)/1000,.05);
    lastFrame = now;
    if (!reducedMotion) {
      heroGroup.rotation.y += delta*.12;
      heroGroup.rotation.x += (pointer.y*.12-heroGroup.rotation.x)*.025;
      projectGroup.rotation.z = -.12+Math.sin(now*.0005)*.04;
      particles.rotation.y += delta*.008;
      camera.position.x += (pointer.x*.28-camera.position.x*.0-camera.position.x)*.018;
      camera.position.y += (-pointer.y*.18-camera.position.y*.0-camera.position.y*.01)*.018;
    }
    camera.lookAt(0,0,0);
    renderer.render(scene,camera);
    if (now-lastFrame > 100) lowFrameCount++;
    frameId=requestAnimationFrame(animate);
  }
  document.addEventListener("visibilitychange", () => {
    visible=!document.hidden;
    if (visible){ lastFrame=performance.now(); frameId=requestAnimationFrame(animate); }
    else cancelAnimationFrame(frameId);
  });
  addEventListener("resize", () => {
    camera.aspect=innerWidth/innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth,innerHeight);
    renderer.setPixelRatio(Math.min(devicePixelRatio,isMobile?1.5:2));
  });
  canvas.addEventListener("webglcontextlost", event=>{
    event.preventDefault();
    canvas.style.opacity="0";
  });
  canvas.addEventListener("webglcontextrestored", ()=>{
    canvas.style.opacity="1";
  });
  frameId=requestAnimationFrame(animate);
  setLoaderProgress(82,"ASSEMBLING ROUTE");
} catch (error) {
  canvas.style.display="none";
  setLoaderProgress(100,"STATIC MODE");
  console.warn("WebGL unavailable: designed static fallback active.",error);
}

setLoaderProgress(100,"ROUTE READY");
requestAnimationFrame(() => setTimeout(() => document.querySelector(".loader")?.classList.add("is-hidden"), 240));
