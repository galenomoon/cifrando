use midir::{Ignore, MidiInput, MidiInputConnection};
use std::collections::HashMap;
use std::thread;
use std::time::Duration;
use tauri::{AppHandle, Emitter, Runtime};

const MIDI_SYNC_EVENT: &str = "midi-sync-message";
const CLIENT_NAME: &str = "Cifrando";
const PORT_RESCAN_INTERVAL: Duration = Duration::from_secs(2);
const SYNC_STATUS_BYTES: [u8; 5] = [0xF2, 0xF8, 0xFA, 0xFB, 0xFC];

fn is_sync_message(message: &[u8]) -> bool {
    message.first().is_some_and(|status| SYNC_STATUS_BYTES.contains(status))
}

fn create_midi_input() -> Option<MidiInput> {
    let mut input = MidiInput::new(CLIENT_NAME).ok()?;
    input.ignore(Ignore::SysexAndActiveSense);
    Some(input)
}

fn connect_new_ports<R: Runtime>(app: &AppHandle<R>, scanner: &MidiInput, connections: &mut HashMap<String, MidiInputConnection<()>>) {
    for port in scanner.ports() {
        let port_id = port.id();
        if connections.contains_key(&port_id) {
            continue;
        }
        let Some(input) = create_midi_input() else { continue };
        let emitter = app.clone();
        let connection = input.connect(
            &port,
            "cifrando-sync",
            move |_, message, _| {
                if is_sync_message(message) {
                    let _ = emitter.emit(MIDI_SYNC_EVENT, message.to_vec());
                }
            },
            (),
        );
        if let Ok(connection) = connection {
            connections.insert(port_id, connection);
        }
    }
}

pub fn start_listening_for_midi_sync<R: Runtime>(app: AppHandle<R>) {
    thread::spawn(move || {
        let Some(scanner) = create_midi_input() else { return };
        let mut connections = HashMap::new();
        loop {
            connect_new_ports(&app, &scanner, &mut connections);
            thread::sleep(PORT_RESCAN_INTERVAL);
        }
    });
}
