/**
 * Clearer names. The generator still draws from each setting's original name
 * lists (so every case code rebuilds exactly the same puzzle), then swaps any
 * name that is hard to read, or that doesn't clearly sound male or female, for
 * a familiar one with the same first letter. Same first letter means the
 * initials, the order of the cast and everything else stay identical.
 */
export const CLEARER: Record<string, Record<string, string>> = {
  victorian: {
    Bartholomew: 'Bernard', Ignatius: 'Isaac', Kenelm: 'Kenneth', Thaddeus: 'Thomas', Montague: 'Maurice', Oswald: 'Oliver',
    Eugenie: 'Emily', Ottilie: 'Olivia', Esme: 'Edith', Dorothea: 'Dorothy',
  },
  castle: {
    Aldric: 'Arthur', Drogo: 'Duncan', Edric: 'Edward', Fulk: 'Fergus', Ivo: 'Isaac', Jocelyn: 'John', Merek: 'Martin', Nyle: 'Nigel',
    Osric: 'Owen', Rowan: 'Richard', Ulric: 'Ulysses', Warin: 'William', Ywain: 'Yorick',
    Alys: 'Alice', Elysande: 'Eleanor', Felice: 'Fiona', Hawise: 'Helen', Nicola: 'Nora', Odila: 'Odette', Petronilla: 'Philippa',
    Rohesia: 'Rosamund', Tephania: 'Theresa', Wymarc: 'Winifred', Ermengarde: 'Emma',
  },
  pirate: {
    Bartholomew: 'Bernard', Calico: 'Caleb', Fletcher: 'Francis', Kidd: 'Kane', Morgan: 'Marcus', Obadiah: 'Oliver', Pike: 'Peter',
    Quill: 'Quentin', Rackham: 'Rufus', Vane: 'Victor',
    Bonny: 'Bella', Esperanza: 'Eliza', Flint: 'Fiona', Kestrel: 'Kate', Ophira: 'Olivia', Tempest: 'Tessa',
  },
  egypt: {
    Amenhotep: 'Amir', Chenzira: 'Cyrus', Djedi: 'Darius', Ebo: 'Emad', Funsani: 'Farid', Gyasi: 'Gamal', Horemheb: 'Hassan',
    Kamuzu: 'Khalid', Menna: 'Malik', Nakht: 'Nabil', Osei: 'Omar', Paneb: 'Pasha', Ramose: 'Rami', Sethi: 'Seti', Tutu: 'Tarik',
    Userkaf: 'Usman', Wosret: 'Walid', Yuya: 'Yusuf',
    Chione: 'Cleo', Dendera: 'Dalia', Eshe: 'Esra', Femi: 'Farida', Hatshepsut: 'Hala', Meritamen: 'Maya', Oya: 'Omnia', Urbi: 'Uma',
  },
  western: { Klem: 'Karl', Mosby: 'Moses' },
  cruise: {
    Dashiell: 'Douglas', Fitzgerald: 'Frank', Gatsby: 'Gordon', Sterling: 'Stanley',
    Bette: 'Betty', Harlow: 'Hazel', Jean: 'Joan',
  },
  haunted: {
    Corvin: 'Conrad', Fenwick: 'Frederick', Grimsby: 'Gregory', Hollis: 'Howard', Ichabod: 'Ivan', Orrin: 'Oscar', Poe: 'Percy',
    Thorne: 'Tobias', Vlad: 'Victor',
    Bellatrix: 'Beatrice', Jessamine: 'Josephine', Morticia: 'Miranda', Nyx: 'Nina', Perpetua: 'Penelope', Raven: 'Rosalind', Vesper: 'Violet',
  },
  estate: {
    Digby: 'Douglas', Evelyn: 'Edmund', Jeeves: 'James', Kit: 'Kenneth', Peregrine: 'Peter', Rollo: 'Rupert', Tarquin: 'Timothy',
    Bunty: 'Betty', Lettice: 'Lucy', Phyllida: 'Phoebe', Tuppence: 'Tessa',
  },
  hotel: { Blake: 'Ben', Dev: 'David', Kai: 'Karim', Sami: 'Simon', Dani: 'Diana' },
  casino: { Ace: 'Al', Frankie: 'Frank', Lucky: 'Louie', Mickey: 'Max', Nicky: 'Nick', Sammy: 'Sal' },
  village: {
    Bartram: 'Ben', Dunstan: 'David', Elric: 'Edwin', Fendrel: 'Francis', Hamon: 'Henry', Ivo: 'Isaac', Jordan: 'John', Nob: 'Ned',
    Odo: 'Owen', Ralf: 'Ralph', Wat: 'Will',
    Frideswide: 'Freda', Helewise: 'Helen', Orabel: 'Olive', Parnel: 'Polly', Sarra: 'Sarah', Wenna: 'Wendy',
  },
  arctic: { Rune: 'Rolf', Kaja: 'Karin', Tove: 'Tilda' },
  island: {
    Akoni: 'Andre', Nalu: 'Nico', Sandy: 'Sergio', Wiremu: 'Will',
    Hina: 'Hana', Iolana: 'Isla', Kalea: 'Keira', Pua: 'Paula', Sol: 'Sofia',
  },
  roman: { Aulus: 'Antonius', Galla: 'Gaia', Helvia: 'Helena', Nonia: 'Nina', Porcia: 'Portia' },
  space: {
    Cass: 'Cole', Ira: 'Ian', Pax: 'Pete', Sol: 'Seth', Tycho: 'Theo', Zed: 'Zack',
    Bex: 'Bella', Dara: 'Diana', Io: 'Ivy', Ophira: 'Olivia', Ripley: 'Ruby',
  },
};

export function clearerName(theme: string, name: string): string {
  return CLEARER[theme]?.[name] ?? name;
}
