/**
 * Route-glitch shader for the PixiJS overlay (Pixi v8, GLSL 300-es style,
 * WebGL2 renderer via `preference: 'webgl'`).
 *
 * The vertex source is Pixi's own defaultFilter.vert so filter coordinates
 * match every built-in filter.
 */
export const GLITCH_VERT = `in vec2 aPosition;
out vec2 vTextureCoord;

uniform vec4 uInputSize;
uniform vec4 uOutputFrame;
uniform vec4 uOutputTexture;

vec4 filterVertexPosition( void )
{
    vec2 position = aPosition * uOutputFrame.zw + uOutputFrame.xy;

    position.x = position.x * (2.0 / uOutputTexture.x) - 1.0;
    position.y = position.y * (2.0*uOutputTexture.z / uOutputTexture.y) - uOutputTexture.z;

    return vec4(position, 0.0, 1.0);
}

vec2 filterTextureCoord( void )
{
    return aPosition * (uOutputFrame.zw * uInputSize.zw);
}

void main(void)
{
    gl_Position = filterVertexPosition();
    vTextureCoord = filterTextureCoord();
}
`

export const GLITCH_FRAG = `in vec2 vTextureCoord;

out vec4 finalColor;

uniform sampler2D uTexture;
uniform float uStrength;
uniform float uTime;
uniform float uSeed;

float rand(float n)
{
    return fract(sin(n * 127.1) * 43758.5453123);
}

void main(void)
{
    vec2 uv = vTextureCoord;
    float p = clamp(uStrength, 0.0, 1.0);

    // horizontal block displacement — more bands tear as p rises
    float rows = 16.0;
    float band = floor(uv.y * rows);
    float r = rand(band + uSeed * 17.0);
    float gate = step(0.45 + 0.45 * (1.0 - p), r);
    float shift = (r - 0.5) * 0.28 * p * gate;

    // vertical tear slices near the peak, seeded by time
    float tear = step(1.0 - p * 0.4, rand(floor(uv.x * 24.0) + uSeed * 7.0 + floor(uTime * 8.0)));
    uv.x += shift + tear * (rand(band * 3.0 + floor(uTime * 12.0)) - 0.5) * 0.45 * p;
    uv.y += (rand(band + uSeed) - 0.5) * 0.035 * p;

    // chromatic split grows with strength
    float ca = 0.007 * p;
    float rr = texture(uTexture, uv + vec2(ca, 0.0)).r;
    float gg = texture(uTexture, uv).g;
    float bb = texture(uTexture, uv - vec2(ca, 0.0)).b;
    vec3 col = vec3(rr, gg, bb);

    // phosphor-green noise bands
    float nb = step(0.72 + 0.28 * (1.0 - p), rand(band * 1.7 + floor(uTime * 9.0) + uSeed));
    col = mix(col, vec3(0.28, 0.85, 0.5), nb * 0.4 * p);

    // dark flash deepest at the route swap (p = 1)
    col *= 1.0 - p * 0.45;

    finalColor = vec4(col, texture(uTexture, uv).a);
}
`
