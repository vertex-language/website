// title: Run another program and capture its output
// for: Command, Command.outputBlocking, ExitStatus
package main

import { Command } from "process"

func main() -> error {
    let out = Command.new("echo").arg("hello from a child process").outputBlocking()?
    print("{}", String.fromUtf8(out.stdout).unwrap())
    println("success: {}", out.status.success())
}
