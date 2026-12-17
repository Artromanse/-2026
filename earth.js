// Orthographic sphere in one WebGL pass. The poster stays visible until all maps load.
async function createEarth(canvas) {
  const gl = canvas.getContext("webgl", { antialias: false, depth: false });
  if (!gl) return null;

  const program = gl.createProgram();
  function shader(type, source) {
    const part = gl.createShader(type);
    gl.shaderSource(part, source);
    gl.compileShader(part);
    if (!gl.getShaderParameter(part, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(part));
    }
    gl.attachShader(program, part);
    gl.deleteShader(part);
  }

  shader(gl.VERTEX_SHADER, `
    attribute vec2 vertex;
    void main() { gl_Position = vec4(vertex, 0., 1.); }
  `);
  shader(gl.FRAGMENT_SHADER, `
    precision highp float;
    uniform sampler2D daymap, nightmap, clouds;
    uniform vec3 globe;
    uniform float longitude, latitude, drift, sunZ;
    const float PI = 3.14159265;

    void main() {
      vec2 p = (gl_FragCoord.xy - globe.xy) / globe.z;
      float radius = length(p);
      if (radius > 1.32) discard;
      vec3 n = vec3(p, sqrt(max(0., 1. - dot(p,p))));
      vec3 light = normalize(vec3(-.71, .69, sunZ));
      float sun = dot(n, light);
      float daylight = smoothstep(-.14, .23, sun);
      vec3 blue = vec3(.16, .54, 1.);

      // The thin, sunlit limb continues into a softer halo outside the disc.
      float edge = max(0., radius - 1.);
      float air = .15 + .85 * smoothstep(-.52, .86, sun);
      vec3 halo = blue * (.36 * exp(-22. * edge) + .76 * exp(-150. * edge));
      halo += vec3(.69, .95, 1.) * exp(-550. * edge);
      float coverage = clamp((1. - radius) * globe.z + .5, 0., 1.);
      if (coverage == 0.) {
        gl_FragColor = vec4(halo * air, min(1., air * exp(-38. * edge)));
        return;
      }

      float c = cos(latitude), s = sin(latitude);
      vec2 uv = vec2(.5 + (atan(n.x, n.z*c - n.y*s) + longitude) / (2.*PI),
                     .5 - asin(clamp(n.y*c + n.z*s, -1., 1.)) / PI);
      vec3 terrain = texture2D(daymap, uv).rgb;
      vec3 cities = texture2D(nightmap, uv).rgb;
      float vapor = texture2D(clouds, uv + vec2(drift, 0.)).r;
      float ocean = smoothstep(.08, .25, terrain.b - terrain.r);
      float glint = pow(max(0., dot(n, normalize(light + vec3(0.,0.,1.)))), 40.);
      vec3 day = terrain * vec3(.52,.82,1.04) + vec3(.34,.6,.72) * ocean * glint;
      day = mix(day, vec3(.85,.94,1.), vapor);
      day *= .25 + sqrt(max(sun, 0.));
      vec3 night = cities * vec3(1.65,1.44,1.18) + vapor * vec3(.04,.08,.14);
      vec3 color = mix(night, day, daylight);
      color += air * (blue * pow(1.-n.z, 3.) + vec3(.78,1.,1.) * pow(1.-n.z, 16.));
      gl_FragColor = vec4(mix(halo * air, color, coverage), mix(air, 1., coverage));
    }
  `);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program));
  }
  gl.useProgram(program);
  const vertex = gl.getAttribLocation(program, "vertex");
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(vertex);
  gl.vertexAttribPointer(vertex, 2, gl.FLOAT, false, 0, 0);

  const uniform = name => gl.getUniformLocation(program, name);
  await Promise.all(["daymap", "nightmap", "clouds"].map(async (name, unit) => {
    const image = new Image();
    image.src = `assets/earth/${name}.jpg`;
    await image.decode();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.uniform1i(uniform(name), unit);
  }));

  const globe = uniform("globe");
  const longitude = uniform("longitude");
  const latitude = uniform("latitude");
  const drift = uniform("drift");
  const sunZ = uniform("sunZ");
  return function render(camera, seconds, width, height) {
    const { x, y, radius, angle, tilt } = camera;
    const scale = Math.min(devicePixelRatio, 1.5, 1800 / Math.max(width, height));
    const w = Math.round(width * scale), h = Math.round(height * scale);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    gl.uniform3f(globe, x * scale, h - y * scale, radius * scale);
    gl.uniform1f(longitude, angle + seconds * .024);
    gl.uniform1f(latitude, tilt);
    gl.uniform1f(drift, -seconds * .0012);
    gl.uniform1f(sunZ, camera.sunZ);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
