// title: Parse and check IP addresses
// for: IpAddress, Ipv4Address, SocketAddress, IpPrefix
package main

import { IpAddress, IpPrefix, SocketAddress } from "net"

func main() {
    let ip: IpAddress = "192.168.1.20".parse().unwrap()
    println("{ip}: private {}, loopback {}", ip.isPrivate(), ip.isLoopback())

    let addr: SocketAddress = "[::1]:8080".parse().unwrap()
    println("{} on port {}, v6: {}", addr.ip(), addr.port(), addr.isV6())

    let lan: IpPrefix = "192.168.0.0/16".parse().unwrap()
    println("{lan} contains {ip}: {}", lan.contains(&ip))
}
