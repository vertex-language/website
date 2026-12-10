// title: Run another program and capture its output
// for: Command, Command.outputBlocking, ExitStatus
package main

import "io"
import { Command } from "process"

func main() -> io.Result<()> {
    let out = Command.new("echo").arg("hello from a child process").outputBlocking()?
    print("{}", String.fromUtf8(out.stdout).unwrap())
    println("success: {}", out.status.success())
    Ok(())
}
