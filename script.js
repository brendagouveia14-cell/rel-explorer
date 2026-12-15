
let cena, camera, renderizador, controles;
let organela;
let animacaoIniciada = false;

function iniciar() {
  document.getElementById("inicio").hidden = true;
  document.getElementById("laboratorio").hidden = false;

  if (!animacaoIniciada) {
    criarLaboratorio();
    animacaoIniciada = true;
  }
}

function voltar() {
  document.getElementById("laboratorio").hidden = true;
  document.getElementById("inicio").hidden = false;
}

function criarLaboratorio() {
  const viewer = document.getElementById("viewer");

  cena = new THREE.Scene();
  cena.background = new THREE.Color(0x04110e);

  camera = new THREE.PerspectiveCamera(
    45,
    viewer.clientWidth / viewer.clientHeight,
    0.1,
    1000
  );

  camera.position.set(0, 0, 13);

  renderizador = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
  });

  renderizador.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderizador.setSize(viewer.clientWidth, viewer.clientHeight);
  viewer.innerHTML = "";
  viewer.appendChild(renderizador.domElement);

  controles = new THREE.OrbitControls(camera, renderizador.domElement);
  controles.enableDamping = true;
  controles.dampingFactor = 0.05;
  controles.minDistance = 5;
  controles.maxDistance = 25;

  cena.add(new THREE.AmbientLight(0x8affdf, 0.7));

  const luz = new THREE.PointLight(0x35ffbd, 2.5, 50);
  luz.position.set(4, 5, 7);
  cena.add(luz);

  const luzAzul = new THREE.PointLight(0x167dff, 1.5, 40);
  luzAzul.position.set(-5, -3, -5);
  cena.add(luzAzul);

  organela = new THREE.Group();
  cena.add(organela);

  criarRedeMembranosa();

  window.addEventListener("resize", redimensionar);

  animar();
}

function criarRedeMembranosa() {
  // Pontos de conexão compartilhados: formam uma rede contínua.
  const pontos = [
    [-2.7, 0.2, 0], [-1.8, 1.4, 0.7],
    [-0.6, 2.0, -0.3], [0.8, 1.7, 0.8],
    [2.0, 1.1, 0], [2.8, 0, -0.6],
    [1.8, -1.2, -0.8], [0.4, -1.8, 0.5],
    [-1.1, -1.5, -0.6], [-2.3, -0.9, 0.6],
    [-1.5, 0.2, 1.4], [0, 0.3, 1.7],
    [1.3, 0.1, 1.2], [0.3, 0.8, -1.5],
    [-1.2, 0.7, -1.3], [1.5, -0.5, -1.6],
    [-0.1, -0.9, -1.5], [2.2, 0.2, 1.2],
    [-2.3, 0.8, -0.7], [0.7, 2.2, -1.0]
  ];

  // Cada caminho liga pontos da mesma rede.
  const conexoes = [
    [0,1],[1,2],[2,3],[3,4],[4,5],
    [5,6],[6,7],[7,8],[8,9],[9,0],
    [1,10],[10,11],[11,12],[12,3],
    [2,19],[19,13],[13,14],[14,18],[18,0],
    [11,13],[13,15],[15,6],
    [10,14],[14,16],[16,8],
    [12,17],[17,4],[16,15],[11,16],
    [18,1],[19,3],[7,16],[9,10]
  ];

  const material = new THREE.MeshStandardMaterial({
    color: 0x25c99a,
    emissive: 0x075b43,
    metalness: 0.25,
    roughness: 0.32,
    transparent: true,
    opacity: 0.88
  });

  const brilho = new THREE.MeshBasicMaterial({
    color: 0x8affd8,
    transparent: true,
    opacity: 0.22
  });

  conexoes.forEach((ligacao, indice) => {
    const inicio = new THREE.Vector3(...pontos[ligacao[0]]);
    const fim = new THREE.Vector3(...pontos[ligacao[1]]);

    const meio = new THREE.Vector3()
      .addVectors(inicio, fim)
      .multiplyScalar(0.5);

    meio.x += Math.sin(indice * 2.1) * 0.35;
    meio.y += Math.cos(indice * 1.7) * 0.35;
    meio.z += Math.sin(indice * 1.3) * 0.35;

    const curva = new THREE.CatmullRomCurve3([
      inicio,
      meio,
      fim
    ]);

    const geometria = new THREE.TubeGeometry(
      curva,
      32,
      0.105 + (indice % 3) * 0.018,
      10,
      false
    );

    const tubo = new THREE.Mesh(geometria, material);
    organela.add(tubo);

    // Linha de luz sobre a membrana.
    const geometriaBrilho = new THREE.TubeGeometry(
      curva,
      32,
      0.025,
      6,
      false
    );

    const linha = new THREE.Mesh(geometriaBrilho, brilho);
    organela.add(linha);
  });

  // Pequenas junções arredondadas entre os túbulos.
  const materialJuncoes = new THREE.MeshStandardMaterial({
    color: 0x40e5b1,
    emissive: 0x0a7956,
    roughness: 0.3
  });

  pontos.forEach(ponto => {
    const esfera = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 16, 16),
      materialJuncoes
    );

    esfera.position.set(...ponto);
    organela.add(esfera);
  });
}

function animar() {
  requestAnimationFrame(animar);

  if (organela) {
    organela.rotation.y += 0.0015;
  }

  controles.update();
  renderizador.render(cena, camera);
}

function redimensionar() {
  const viewer = document.getElementById("viewer");

  if (!camera || !renderizador) return;

  camera.aspect = viewer.clientWidth / viewer.clientHeight;
  camera.updateProjectionMatrix();

  renderizador.setSize(
    viewer.clientWidth,
    viewer.clientHeight
  );
}
