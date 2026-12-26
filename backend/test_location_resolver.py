import unittest

from backend.location_resolver import extract_location_candidates, resolve_text_location


class LocationResolverTests(unittest.TestCase):
    def test_route_endpoints_are_extracted_from_article_body(self):
        description = (
            "L'incidente e avvenuto lungo la Sp 146 Sapigno - Romagnano, "
            "nel territorio del comune di Sant'Agata Feltria."
        )
        candidates = extract_location_candidates("Frontale nella notte", description, "Sant'Agata Feltria")
        self.assertEqual(candidates[0].name, "Romagnano")
        self.assertEqual(candidates[0].address, "SP 146, Romagnano, Sant'Agata Feltria")

    def test_prose_in_corso_di_accertamento_is_not_a_street(self):
        candidates = extract_location_candidates(
            "Frontale nella notte",
            "Per cause ancora in corso di accertamento una vettura ha invaso la carreggiata.",
            "Sant'Agata Feltria",
        )
        self.assertEqual(candidates, [])

    def test_street_can_end_before_event_preposition(self):
        candidates = extract_location_candidates(
            "Incidente sul lavoro",
            "Il fatto e avvenuto in viale Fulvio Testi a Milano nella serata di lunedi.",
            "Milano",
        )
        self.assertEqual(candidates[0].name, "viale Fulvio Testi")

    def test_station_is_a_precise_landmark(self):
        candidates = extract_location_candidates(
            "Tragedia ferroviaria",
            "Il fatto e avvenuto nella stazione di Greco Pirelli nella serata di lunedi.",
            "Milano",
        )
        self.assertEqual(candidates[0].name, "stazione Greco Pirelli")

    def test_named_neighborhood_in_title_is_a_precise_candidate(self):
        candidates = extract_location_candidates(
            "Feroce rapina a Marebello, individuati i presunti autori",
            "La violenta aggressione e avvenuta nella notte.",
            "Rimini",
        )
        self.assertEqual(candidates[0].name, "Marebello")
        self.assertEqual(candidates[0].query, "Marebello, Rimini")
        self.assertEqual(candidates[0].kind, "named-place")

    def test_geocoded_hamlet_must_be_near_its_municipality(self):
        description = "Incidente lungo la SP 146 Sapigno - Romagnano, nel comune di Sant'Agata Feltria."

        result = resolve_text_location(
            "Frontale",
            description,
            "Sant'Agata Feltria",
            (43.8639857, 12.2083964),
            lambda query: (43.9219111, 12.1674664) if query.startswith("Romagnano") else None,
        )

        self.assertIsNotNone(result)
        self.assertEqual(result[:3], (43.9219111, 12.1674664, "SP 146, Romagnano, Sant'Agata Feltria"))

    def test_distant_homonym_is_rejected(self):
        description = "Incidente lungo la SP 146 Sapigno - Romagnano, nel comune di Sant'Agata Feltria."
        result = resolve_text_location(
            "Frontale",
            description,
            "Sant'Agata Feltria",
            (43.8639857, 12.2083964),
            lambda _query: (45.0, 9.0),
        )
        self.assertIsNone(result)

    def test_house_number_street_and_altezza_are_extracted(self):
        candidates = extract_location_candidates(
            "Investimento in via Roma 10, Milano",
            "Sul posto i soccorsi sono arrivati all'altezza di piazza Duomo a Milano.",
            "Milano",
        )
        names = [candidate.name for candidate in candidates]
        self.assertIn("via Roma 10", names)
        self.assertIn("piazza Duomo", names)

    def test_large_landmark_names_and_motorways_are_extracted(self):
        landmark = extract_location_candidates(
            "Fiamme nel centro commerciale I Gigli",
            "I vigili del fuoco sono intervenuti nella struttura.",
            "Campi Bisenzio",
        )
        self.assertEqual(landmark[0].name, "centro commerciale I Gigli")
        self.assertEqual(landmark[0].kind, "landmark")
        roads = extract_location_candidates(
            "Traffico bloccato sulla A14",
            "Coda di cinque chilometri nei pressi di Imola.",
            "Faenza",
        )
        self.assertIn("A14", [candidate.name for candidate in roads])
        self.assertIn("Imola", [candidate.name for candidate in roads])

    def test_abbreviated_street_types_are_expanded_for_geocoding(self):
        candidates = extract_location_candidates(
            "Traffico bloccato in v.le Fulvio Testi e in p.zza Duomo",
            "Milano, disagi nella mattinata.",
            "Milano",
        )
        names = [candidate.name for candidate in candidates]
        self.assertIn("viale Fulvio Testi", names)
        self.assertIn("piazza Duomo", names)

    def test_route_events_can_fall_back_to_the_road_itself(self):
        candidates = extract_location_candidates(
            "Frontale nella notte",
            "Incidente lungo la SP 146 Sapigno - Romagnano, nel territorio di Sant'Agata Feltria.",
            "Sant'Agata Feltria",
        )
        self.assertEqual(
            [candidate.name for candidate in candidates[:3]],
            ["Romagnano", "Sapigno", "SP 146"],
        )


if __name__ == "__main__":
    unittest.main()
