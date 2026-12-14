// title: Ray-trace a 3D scene on the GPU
package main

import "gpu"

func dot(a: (float32, float32, float32), b: (float32, float32, float32)) -> float32 {
    a.0 * b.0 + a.1 * b.1 + a.2 * b.2
}

// How far along the ray from `o` in direction `d` it meets the unit ball at (0, 0, 3), if it does.
func hitBall(o: (float32, float32, float32), d: (float32, float32, float32)) -> float32 {
    let oc = (o.0, o.1, o.2 - 3.0)
    let b = dot(oc, d)
    let disc = b * b - dot(oc, oc) + 1.0
    if disc < 0.0 { -1.0 } else { -b - disc.sqrt() }
}

// One thread per character: follow a ray from the camera and work out how bright that point is.
kernel func trace(width: uint, height: uint, light: &mut [float32]) {
    let i = gpu.index()
    if i >= light.len() {
        return
    }
    let x = ((i % width) as float32 / width as float32 - 0.5) * (width as float32) / (height as float32) * 0.42
    let y = 0.38 - (i / width) as float32 / height as float32
    let len = (x * x + y * y + 1.0).sqrt()
    let d = (x / len, y / len, 1.0 / len)
    let sun = (-0.577f32, 0.577f32, -0.577f32)

    let t = hitBall((0.0, 0.0, 0.0), d)
    if t > 0.0 {
        let n = (t * d.0, t * d.1, t * d.2 - 3.0)
        light[i] = 0.12 + 0.88 * dot(n, sun).max(0.0)
    } else if d.1 < 0.0 {
        // The floor at y = -1, in shadow where the ball blocks the sun.
        let p = (-d.0 / d.1, -1.0f32, -d.2 / d.1)
        light[i] = if hitBall(p, sun) > 0.0 { 0.12 } else { 0.3 }
    } else {
        light[i] = 0.0
    }
}

func main() -> gpu.Result<()> {
    let (width, height): (uint, uint) = (60, 20)
    var light: Vec<float32> = vec[0.0; width * height]
    trace.launchBlocking(light.len(), (width, height, &mut light))?

    let shades = " .:-=+*#%@".asBytes()
    for row in light.chunks(width) {
        let line: String = row.iter().map(func(l) { shades[(*l * 9.0) as uint] as char }).collect()
        println("{line}")
    }
    println("on {}", gpu.Device.default()?.name())
    Ok(())
}
