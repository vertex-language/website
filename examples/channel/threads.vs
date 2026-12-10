// title: Send values from one thread to another
// for: unbounded, Sender.sendBlocking, Receiver.recvBlocking
package main

import "channel"
import "thread"

func main() {
    let (tx, rx) = channel.unbounded()
    let producer = thread.spawn(func() {
        for n in 1..4 {
            tx.sendBlocking(n * 10).unwrap()
        }
    })
    for _ in 0..3 {
        println("got {}", rx.recvBlocking().unwrap())
    }
    producer.join().unwrap()
}
