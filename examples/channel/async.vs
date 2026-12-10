// title: A bounded channel between tasks
// for: bounded, Sender.send, Receiver.recv
package main

import "channel"
import "task"
import { Sender } from "channel"

async func produce(tx: Sender<&static string>) {
    for word in vec["one", "two", "three"] {
        tx.send(word).await.unwrap()
    }
}

async func main() {
    let (tx, rx) = channel.bounded(2)
    let producer = task.spawn(produce(tx))
    for _ in 0..3 {
        println("{}", rx.recv().await.unwrap())
    }
    producer.await
}
