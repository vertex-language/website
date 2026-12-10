// title: Read arguments and environment variables
// for: args, get, set, os, arch
package main

import "env"

func main() {
    let args = env.args()
    println("{} argument(s)", args.len())

    env.set("APP_MODE", "production")
    match env.get("APP_MODE") {
        Some(mode) => println("mode: {mode}")
        None => println("mode not set")
    }
    println("running on {}", env.os())
}
