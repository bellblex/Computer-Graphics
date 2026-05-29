#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
varying vec3 vLocalPosition;

uniform sampler2D uSampler;
uniform float timeFactor;
uniform float uPanoramaSize;
uniform float uTextureCloudsEnabled;
uniform float uTextureCloudOpacity;
uniform float uFogEnabled;
uniform float uCloudDensity;
uniform float uCloudCoverage;
uniform float uCloudHeight;
uniform float uCloudThickness;
uniform float uCloudEdgeSoftness;
uniform float uCloudSeparation;
uniform float uCloudIntensityVariation;
uniform vec3 uCameraPosition;
uniform vec3 uSunPosition;

float hash(vec3 p) {
    p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float noise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);

    float n000 = hash(i + vec3(0.0, 0.0, 0.0));
    float n100 = hash(i + vec3(1.0, 0.0, 0.0));
    float n010 = hash(i + vec3(0.0, 1.0, 0.0));
    float n110 = hash(i + vec3(1.0, 1.0, 0.0));
    float n001 = hash(i + vec3(0.0, 0.0, 1.0));
    float n101 = hash(i + vec3(1.0, 0.0, 1.0));
    float n011 = hash(i + vec3(0.0, 1.0, 1.0));
    float n111 = hash(i + vec3(1.0, 1.0, 1.0));

    float nx00 = mix(n000, n100, f.x);
    float nx10 = mix(n010, n110, f.x);
    float nx01 = mix(n001, n101, f.x);
    float nx11 = mix(n011, n111, f.x);
    float nxy0 = mix(nx00, nx10, f.y);
    float nxy1 = mix(nx01, nx11, f.y);

    return mix(nxy0, nxy1, f.z);
}

float fbm(vec3 p) {
    float value = 0.0;
    float amplitude = 0.5;

    for (int i = 0; i < 3; i++) {
        value += amplitude * noise(p);
        p = p * 2.17 + vec3(4.1, 7.3, 2.8);
        amplitude *= 0.52;
    }

    return value;
}

float cloudDensityAt(vec3 p) {
    float radial = length(p) / uPanoramaSize;
    float domeMask = 1.0 - smoothstep(0.94, 1.0, radial);
    domeMask *= smoothstep(-uPanoramaSize * 0.03, uPanoramaSize * 0.08, p.y);

    float base = uCloudHeight;
    float top = uCloudHeight + uCloudThickness;
    float edge = max(uPanoramaSize * 0.08, uCloudThickness * uCloudEdgeSoftness * 0.45);
    float heightMask = smoothstep(base - edge, base + edge, p.y);
    heightMask *= 1.0 - smoothstep(top - edge, top + edge, p.y);

    vec3 wind = vec3(timeFactor * 2.4, 0.0, timeFactor * 0.85);

    float largePuffs = fbm((p + wind) * 0.024);
    float mediumPuffs = fbm((p.zyx + wind * 1.25) * 0.045);
    float detail = fbm((p + wind * 1.8) * 0.075);
    float wisps = fbm((p.xzy + wind.zyx) * 0.145);

    float shapedClouds = largePuffs * 0.50 + mediumPuffs * 0.28 + detail * 0.16 + wisps * 0.06;
    float threshold = mix(0.82, 0.42, uCloudCoverage) + uCloudSeparation * 0.16;
    float edgeWidth = mix(0.26, 0.08, uCloudSeparation);
    float puffs = smoothstep(threshold, threshold + edgeWidth, shapedClouds);
    puffs *= smoothstep(0.18, 0.88, largePuffs);

    float variation = mix(1.0, 0.35 + largePuffs * 1.35, uCloudIntensityVariation);
    float ambientMist = (0.02 + 0.10 * fbm((p + wind * 0.35) * 0.015)) * (1.0 - uCloudSeparation * 0.72);
    float topBias = smoothstep(0.0, 0.85, p.y / uPanoramaSize);
    float scatteredMist = (ambientMist + puffs * variation) * mix(0.72, 1.20, topBias);

    return clamp(scatteredMist * heightMask, 0.0, 1.0) * domeMask;
}

bool raySphereIntersection(vec3 origin, vec3 direction, float radius, out float entryDistance, out float exitDistance) {
    float b = dot(origin, direction);
    float c = dot(origin, origin) - radius * radius;
    float discriminant = b * b - c;

    if (discriminant < 0.0) {
        return false;
    }

    float root = sqrt(discriminant);
    entryDistance = -b - root;
    exitDistance = -b + root;

    return exitDistance > 0.0;
}

void main() {
    vec2 textureUV = vTextureCoord;
    textureUV.x += timeFactor * 0.004;
    textureUV.y += sin(textureUV.x * 12.0 + timeFactor * 0.25) * 0.01;

    vec4 textureCloud = texture2D(uSampler, textureUV);
    textureCloud.rgb *= vec3(0.96, 0.98, 1.0);
    float textureLuminance = dot(textureCloud.rgb, vec3(0.299, 0.587, 0.114));
    float textureMask = textureCloud.a;

    if (textureCloud.a > 0.98) {
        textureMask = smoothstep(0.34, 0.86, textureLuminance);
    }

    textureCloud.a = textureMask * uTextureCloudOpacity * uTextureCloudsEnabled;

    vec3 rayDirection = normalize(vLocalPosition - uCameraPosition);
    float entryDistance = 0.0;
    float exitDistance = 0.0;

    if (!raySphereIntersection(uCameraPosition, rayDirection, uPanoramaSize, entryDistance, exitDistance)) {
        if (textureCloud.a < 0.015) {
            discard;
        }

        gl_FragColor = textureCloud;
        return;
    }

    entryDistance = max(entryDistance, 0.0);

    float transmittance = 1.0;
    float scatteredLight = 0.0;

    vec3 sunDirection = normalize(uSunPosition - uCameraPosition);
    float sunAmount = pow(max(dot(rayDirection, sunDirection), 0.0), 5.0);

    if (uFogEnabled > 0.5) {
        float marchDistance = max(exitDistance - entryDistance, 0.001);
        float stepDistance = marchDistance / 10.0;

        for (int i = 0; i < 10; i++) {
            float t = entryDistance + (float(i) + 0.5) * stepDistance;
            vec3 samplePosition = uCameraPosition + rayDirection * t;
            float density = cloudDensityAt(samplePosition) * uCloudDensity;
            float alpha = 1.0 - exp(-density * stepDistance * 0.018);

            scatteredLight += transmittance * alpha * (0.62 + sunAmount * 0.75);
            transmittance *= 1.0 - alpha;

            if (transmittance < 0.04) {
                break;
            }
        }
    }

    float fogOpacity = clamp(1.0 - transmittance, 0.0, 0.82);

    float horizonGlow = 1.0 - smoothstep(0.05, 0.55, abs(vTextureCoord.y - 0.72));
    vec3 coolFog = vec3(0.78, 0.84, 0.90);
    vec3 warmLight = vec3(1.00, 0.92, 0.76);
    vec3 cloudColor = mix(coolFog, warmLight, clamp(scatteredLight * 0.55 + sunAmount * 0.35, 0.0, 1.0));
    cloudColor += horizonGlow * vec3(0.05, 0.05, 0.04);

    float textureAlpha = textureCloud.a;
    float finalAlpha = fogOpacity + textureAlpha * (1.0 - fogOpacity);

    if (finalAlpha < 0.015) {
        discard;
    }

    vec3 finalColor = cloudColor * fogOpacity;
    finalColor += textureCloud.rgb * textureAlpha * (1.0 - fogOpacity);
    finalColor /= max(finalAlpha, 0.001);

    gl_FragColor = vec4(finalColor, finalAlpha);
}
