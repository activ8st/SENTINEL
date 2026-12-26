"""Shared retention policy for news incidents."""

from __future__ import annotations

import datetime as dt
import os

DEFAULT_MAX_NEWS_AGE_DAYS = 15
MAX_FILTER_DAYS = 14


def _configured_days() -> int:
    try:
        days = int(os.getenv("SENTINEL_MAX_NEWS_AGE_DAYS", str(DEFAULT_MAX_NEWS_AGE_DAYS)))
    except ValueError:
        days = DEFAULT_MAX_NEWS_AGE_DAYS
    return max(1, days)


MAX_NEWS_AGE = dt.timedelta(days=_configured_days())


def utc_now() -> dt.datetime:
    return dt.datetime.now(dt.UTC).replace(tzinfo=None)


def retention_cutoff(now: dt.datetime | None = None) -> dt.datetime:
    return (now or utc_now()) - MAX_NEWS_AGE
