Extract every invoice from the text between the triple quotes.

"""
Invoice 1042 from Acme Ltd, total 120.50 EUR, due 2026-12-01.
Invoice 1043 from Bolt GmbH, total 89.00 EUR, due 2026-12-15.
"""

Return only a JSON array of objects with keys `number`, `vendor`, `total`, `currency`, `due`.

Done when: the JSON parses and has one object per invoice.
