from pipeline.processor import (
    build_deterministic_digest,
    build_deterministic_mcq,
    classify_category_and_tags,
    extract_key_figures,
    is_duplicate,
    score_relevance,
)


def test_score_relevance_filters_tenders():
    tender = {
        "source": "PIB India",
        "title": "Notice inviting tender and corrigendum for office chairs",
        "summary": "Routine administrative tender notice.",
    }
    policy = {
        "source": "RBI Press Releases",
        "title": "RBI MPC keeps repo rate unchanged at 6.50%",
        "summary": "The Monetary Policy Committee decided to keep the policy repo rate unchanged at 6.50% to align inflation with the target.",
    }
    assert score_relevance(tender) < 0
    assert score_relevance(policy) > 5


def test_is_duplicate_catches_near_identical_headlines():
    seen = []
    assert is_duplicate("RBI keeps repo rate unchanged at 6.50%", seen) is False
    assert is_duplicate("RBI keeps repo rate unchanged at 6.50 percent", seen) is True


def test_extract_key_figures_and_mcq():
    fact = "SEBI raised the investment cap by 25% to Rs. 500 crore in 2026."
    figures = extract_key_figures(fact)
    assert "25%" in figures
    assert "Rs. 500 crore" in figures
    assert "2026" in figures

    mcqs = build_deterministic_mcq(
        title="SEBI investment cap update",
        source="SEBI Press Releases",
        category="Polity, Governance & Schemes",
        core_fact=fact,
        key_figures=figures,
        static_gk=["SEBI Headquarters: Mumbai."],
    )
    assert len(mcqs) == 1
    assert len(mcqs[0]["options"]) == 4
    assert mcqs[0]["answer"] in mcqs[0]["options"]


def test_build_deterministic_digest_end_to_end():
    sample_entries = [
        {
            "source": "ISRO",
            "title": "ISRO launches PSLV satellite mission from Sriharikota",
            "published_date": "13 Dec 2026",
            "summary": "ISRO successfully placed an earth observation satellite weighing 1,200 kg into orbit in 2026. The mission strengthens disaster monitoring.",
            "link": "https://www.isro.gov.in/example",
            "image": None,
        }
    ]
    items = build_deterministic_digest(sample_entries, target_count=5)
    assert len(items) == 1
    cat, tags = classify_category_and_tags(sample_entries[0])
    assert cat == "Science, Tech & Defence"
    assert "SSC" in tags
    assert items[0]["mcqs"][0]["answer"] in items[0]["mcqs"][0]["options"]